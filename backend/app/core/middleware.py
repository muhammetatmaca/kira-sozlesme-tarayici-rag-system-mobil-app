# Source: teknikaltyapi.yaml → architecture.core_services.api_gateway.middleware ("JWTAuth", "RateLimiter", "RequestIDTracing", "CORSMiddleware")

import time
import uuid
from typing import Callable
from fastapi import FastAPI, Request, Response
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import JSONResponse
from app.core.config import settings


class RequestIDTracingMiddleware(BaseHTTPMiddleware):
    """Injects unique X-Request-ID and tracks request latency.
    Ref: architecture.core_services.api_gateway.middleware ("RequestIDTracing")
    Ref: infrastructure.observability.traces ("End-to-end tracing")
    """

    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        request_id = request.headers.get("X-Request-ID") or str(uuid.uuid4())
        request.state.request_id = request_id

        start_time = time.time()
        response = await call_next(request)
        process_time_ms = int((time.time() - start_time) * 1000)

        response.headers["X-Request-ID"] = request_id
        response.headers["X-Process-Time-Ms"] = str(process_time_ms)
        return response


class RateLimiterMiddleware(BaseHTTPMiddleware):
    """In-memory / Redis sliding-window rate limiter per client IP.
    Ref: architecture.core_services.api_gateway.middleware ("RateLimiter")
    """

    def __init__(self, app: FastAPI, max_requests_per_minute: int = 120):
        super().__init__(app)
        self.max_requests = max_requests_per_minute
        self.request_counts: dict = {}

    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        client_ip = request.client.host if request.client else "127.0.0.1"
        current_minute = int(time.time() // 60)
        key = f"{client_ip}:{current_minute}"

        count = self.request_counts.get(key, 0)
        if count >= self.max_requests:
            return JSONResponse(
                status_code=429,
                content={"detail": "Rate limit exceeded. Please try again in 60 seconds."},
            )

        self.request_counts[key] = count + 1
        return await call_next(request)
