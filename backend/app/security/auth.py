# Source: teknikaltyapi.yaml → security.authentication, architecture.core_services.api_gateway.middleware

import uuid
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, Optional
import jwt
from fastapi import Depends, HTTPException, Security, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from redis.asyncio import Redis
from app.core.config import settings

security_bearer = HTTPBearer(auto_error=True)


class AuthTokenService:
    """JWT RS256 / HS256 authentication and session management.
    Ref: security.authentication.method ("JWT RS256 with short-lived access tokens (15min) + refresh tokens (7d)")
    Ref: security.authentication.session_management ("Redis-backed, revocable, device fingerprinting")
    """

    def __init__(self) -> None:
        self.algorithm = settings.JWT_ALGORITHM
        self.access_token_expire_minutes = settings.JWT_ACCESS_TOKEN_EXPIRE_MINUTES
        self.refresh_token_expire_days = settings.JWT_REFRESH_TOKEN_EXPIRE_DAYS

    def create_access_token(self, user_id: str, claims: Optional[Dict[str, Any]] = None) -> str:
        payload = {
            "sub": str(user_id),
            "iat": datetime.now(timezone.utc),
            "exp": datetime.now(timezone.utc) + timedelta(minutes=self.access_token_expire_minutes),
            "type": "access",
            **(claims or {}),
        }
        if settings.JWT_PRIVATE_KEY and self.algorithm.startswith("RS"):
            return jwt.encode(payload, settings.JWT_PRIVATE_KEY, algorithm=self.algorithm)
        return jwt.encode(payload, settings.APP_ENCRYPTION_KEY, algorithm="HS256")

    def decode_token(self, token: str) -> Dict[str, Any]:
        try:
            if settings.JWT_PUBLIC_KEY and self.algorithm.startswith("RS"):
                payload = jwt.decode(token, settings.JWT_PUBLIC_KEY, algorithms=[self.algorithm])
            else:
                payload = jwt.decode(token, settings.APP_ENCRYPTION_KEY, algorithms=["HS256", "RS256"])
            return payload
        except jwt.ExpiredSignatureError:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Token has expired",
                headers={"WWW-Authenticate": "Bearer"},
            )
        except jwt.PyJWTError:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Could not validate credentials",
                headers={"WWW-Authenticate": "Bearer"},
            )


auth_token_service = AuthTokenService()


class AuthenticatedUser:
    def __init__(self, user_id: uuid.UUID, email: Optional[str] = None, subscription_tier: str = "free"):
        self.id = user_id
        self.email = email
        self.subscription_tier = subscription_tier


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Security(security_bearer),
) -> AuthenticatedUser:
    """FastAPI dependency to extract and validate authenticated user from JWT token.
    Ref: security.authentication, security.authorization
    """
    token = credentials.credentials
    payload = auth_token_service.decode_token(token)
    user_id_str = payload.get("sub")
    if not user_id_str:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication token: missing subject",
        )
    try:
        user_uuid = uuid.UUID(user_id_str)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid user ID format in token",
        )

    email = payload.get("email")
    subscription_tier = payload.get("subscription_tier", "free")

    return AuthenticatedUser(
        user_id=user_uuid,
        email=email,
        subscription_tier=subscription_tier,
    )
