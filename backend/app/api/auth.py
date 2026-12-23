import secrets
from typing import Annotated

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.core.config import settings

bearer_scheme = HTTPBearer(auto_error=False)


def validate_token_configuration() -> None:
    configured_tokens = (
        settings.ADMIN_API_TOKEN,
        settings.VIEWER_API_TOKEN,
    )
    if any(not token for token in configured_tokens):
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Separate admin and viewer API tokens must be configured.",
        )
    if any(len(token) < 32 for token in configured_tokens):
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Configured API tokens must be at least 32 characters.",
        )
    if secrets.compare_digest(
        settings.ADMIN_API_TOKEN, settings.VIEWER_API_TOKEN
    ):
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Admin and viewer API tokens must be different.",
        )


def get_current_role(
    credentials: Annotated[
        HTTPAuthorizationCredentials | None,
        Depends(bearer_scheme),
    ],
) -> str:
    validate_token_configuration()
    if credentials is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Bearer authentication is required.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    token = credentials.credentials
    if secrets.compare_digest(
        token, settings.ADMIN_API_TOKEN
    ):
        return "admin"
    if secrets.compare_digest(
        token, settings.VIEWER_API_TOKEN
    ):
        return "viewer"
    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid bearer token.",
        headers={"WWW-Authenticate": "Bearer"},
    )


def require_admin(role: Annotated[str, Depends(get_current_role)]) -> str:
    if role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator role is required.",
        )
    return role
