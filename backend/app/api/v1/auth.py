from fastapi import APIRouter, Depends

from app.api.auth import get_current_role

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.get("/session")
def get_session(role: str = Depends(get_current_role)) -> dict[str, str]:
    return {"role": role}
