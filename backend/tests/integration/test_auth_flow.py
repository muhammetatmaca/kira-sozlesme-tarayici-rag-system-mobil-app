# Source: teknikaltyapi.yaml → testing.integration_tests.focus ("Auth flows"), security.authentication

import uuid
import pytest
from app.security.auth import auth_token_service


def test_jwt_rs256_token_lifecycle() -> None:
    """Validates JWT access token generation and claims decoding.
    Ref: security.authentication.method ("JWT RS256 with short-lived access tokens (15min)")
    """
    user_id = str(uuid.uuid4())
    token = auth_token_service.create_access_token(
        user_id=user_id,
        claims={"email": "test@kiraai.com", "subscription_tier": "pro"},
    )
    assert isinstance(token, str)

    payload = auth_token_service.decode_token(token)
    assert payload["sub"] == user_id
    assert payload["email"] == "test@kiraai.com"
    assert payload["subscription_tier"] == "pro"
    assert payload["type"] == "access"
