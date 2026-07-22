import asyncio

from agents.base.state import WorkflowState
from agents.inventory.agent import InventoryAgent


async def main():

    agent = InventoryAgent()

    state = WorkflowState(
        query="PHC-14 has only 2 days of insulin stock. Nearby PHC-8 has a 30-day surplus. Recommend an action."
    )

    result = await agent.execute(state)

    print(result.model_dump_json(indent=2))


asyncio.run(main())
