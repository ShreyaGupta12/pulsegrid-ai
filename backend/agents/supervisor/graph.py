from langgraph.graph import StateGraph, START, END

from agents.base.state import WorkflowState

from agents.inventory.agent import inventory_agent
from agents.beds.agent import bed_agent
from agents.doctor.agent import doctor_agent
from agents.patient.agent import patient_agent

from agents.supervisor.router import router
from agents.inventory.agent import inventory_agent


async def inventory_node(state: WorkflowState):
    result = await inventory_agent.execute(state)
    state.results["inventory"] = result.model_dump()
    return state


async def beds_node(state: WorkflowState):
    result = await bed_agent.execute(state)
    state.results["beds"] = result.model_dump()
    return state


async def doctors_node(state: WorkflowState):
    result = await doctor_agent.execute(state)
    state.results["doctors"] = result.model_dump()
    return state


async def patients_node(state: WorkflowState):
    result = await patient_agent.execute(state)
    state.results["patients"] = result.model_dump()
    return state

def route_query(state: WorkflowState):

    return router.route(state.query)

builder = StateGraph(WorkflowState)

builder.add_node("inventory", inventory_node)
builder.add_node("beds", beds_node)
builder.add_node("doctors", doctors_node)
builder.add_node("patients", patients_node)
builder.add_conditional_edges(
    START,
    route_query,
    {
        "inventory": "inventory",
        "beds": "beds",
        "doctors": "doctors",
        "patients": "patients",
    },
)
builder.add_edge("inventory", END)
builder.add_edge("beds", END)
builder.add_edge("doctors", END)
builder.add_edge("patients", END)

graph = builder.compile()