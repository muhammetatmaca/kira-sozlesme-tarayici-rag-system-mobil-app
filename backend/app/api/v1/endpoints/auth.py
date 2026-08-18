# Source: teknikaltyapi.yaml → security.authentication, database.tables.users

import uuid
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.models.user import User
from app.security.auth import auth_token_service

router = APIRouter(prefix="/auth", tags=["Authentication"])


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int


class LoginRequest(BaseModel):
    email: EmailStr
    phone: Optional[str] = None
    subscription_tier: Optional[str] = "free"


@router.post("/token", response_model=TokenResponse, summary="Obtain access token")
async def obtain_token(body: LoginRequest, db: AsyncSession = Depends(get_db)) -> TokenResponse:
    """Authenticates or registers user and issues JWT token."""
    res = await db.execute(select(User).where(User.email == body.email))
    user = res.scalar_one_or_none()
    if not user:
        user = User(
            id=uuid.uuid4(),
            email=body.email,
            phone=body.phone,
            subscription_tier=body.subscription_tier or "free",
        )
        db.add(user)
        await db.commit()

    token = auth_token_service.create_access_token(
        user_id=str(user.id),
        claims={"email": user.email, "subscription_tier": user.subscription_tier},
    )

    return TokenResponse(
        access_token=token,
        expires_in=15 * 60,
    )
