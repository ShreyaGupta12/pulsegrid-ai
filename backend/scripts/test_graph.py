import asyncio

from agents.base.state import WorkflowState
from agents.supervisor.graph import graph


async def main():

    state = WorkflowState(
        query="Doctor attendance dropped below 60%"
    )

    result = await graph.ainvoke(state)

    print(result)


asyncio.run(main())
