# Source: teknikaltyapi.yaml → architecture.core_services.api_gateway, infrastructure.observability

from contextlib import asynccontextmanager
from typing import AsyncGenerator
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from prometheus_fastapi_instrumentator import Instrumentator
from app.api.v1.api import api_router
from app.core.config import settings
from app.core.middleware import RateLimiterMiddleware, RequestIDTracingMiddleware


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    """Application lifespan for initializing connections."""
    # Sentry initialization
    if settings.SENTRY_DSN:
        import sentry_sdk
        sentry_sdk.init(
            dsn=settings.SENTRY_DSN,
            traces_sample_rate=1.0,
            profiles_sample_rate=1.0,
        )
    yield


app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    docs_url=f"{settings.API_V1_STR}/docs",
    redoc_url=f"{settings.API_V1_STR}/redoc",
    lifespan=lifespan,
)

# Middlewares (Ref: architecture.core_services.api_gateway.middleware)
# 1. CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 2. Request ID Tracing
app.add_middleware(RequestIDTracingMiddleware)

# 3. Rate Limiter
app.add_middleware(RateLimiterMiddleware, max_requests_per_minute=120)

# Include API V1 Router
app.include_router(api_router, prefix=settings.API_V1_STR)

# Observability - Prometheus metrics
# Ref: infrastructure.observability.metrics ("Prometheus + Grafana")
if settings.PROMETHEUS_METRICS_ENABLED:
    Instrumentator().instrument(app).expose(app, endpoint="/metrics")


@app.get(f"{settings.API_V1_STR}/health", tags=["Health"])
async def health_check() -> dict:
    """Health check endpoint for container orchestrators and load balancers."""
    return {
        "status": "healthy",
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "environment": settings.ENVIRONMENT,
    }
