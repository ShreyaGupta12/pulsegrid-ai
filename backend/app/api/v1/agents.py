from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.auth import get_current_role
from app.api.deps import get_db
from app.repositories.dashboard_repository import DashboardRepository
from agents.base.state import WorkflowState
from agents.supervisor.graph import graph
from app.schemas.agent import AgentQuery

router = APIRouter(
    prefix="/agents",
    tags=["Agents"],
    dependencies=[Depends(get_current_role)],
)

@router.post("/query")
async def query_agent(payload: AgentQuery, db: Session = Depends(get_db)):
    # The workflow receives only aggregate operational data, never patient-level
    # records or diagnoses.
    context = DashboardRepository(db).get_summary()

    state = WorkflowState(
        query=payload.query,
        context=context,
        memory=[],
    )

    result = await graph.ainvoke(state)

    return result.model_dump() if isinstance(result, WorkflowState) else result