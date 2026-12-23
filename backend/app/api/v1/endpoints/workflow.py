from fastapi import APIRouter, Depends, HTTPException, status

from app.api.auth import get_current_role

router = APIRouter(
    tags=["Workflow"],
    dependencies=[Depends(get_current_role)],
)


@router.post("/workflow/run")
async def run_workflow():
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Use POST /api/v1/agents/query for supported copilot workflows.",
    )
