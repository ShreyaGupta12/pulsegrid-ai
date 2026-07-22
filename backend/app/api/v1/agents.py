from fastapi import APIRouter

from agents.base.state import WorkflowState
from agents.supervisor.graph import graph
from app.schemas.agent import AgentQuery

router = APIRouter(prefix="/agents", tags=["Agents"])

@router.post("/query")
async def query_agent(payload: AgentQuery):

    state = WorkflowState(
        query=payload.query,
        context={},
        memory=[],
    )

    result = await graph.ainvoke(state)

    return result