from fastapi import APIRouter

router = APIRouter(tags=["Workflow"])


@router.post("/workflow/run")
async def run_workflow():
    return {
        "status": "initialized",
        "message": "LangGraph workflow will execute here."
    }
