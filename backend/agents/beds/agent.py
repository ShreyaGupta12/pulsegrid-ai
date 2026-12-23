from agents.base.agent import BaseAgent
from agents.base.types import AgentResult
from agents.base.state import WorkflowState

class BedAgent(BaseAgent):

    name = "beds"

    async def execute(self, state: WorkflowState):
        summary = state.context.get("summary", {})
        total = summary.get("total_beds", 0)
        occupied = summary.get("occupied_beds", 0)
        available = summary.get("available_beds", 0)
        response = {
            "total_beds": total,
            "occupied_beds": occupied,
            "available_beds": available,
        }
        text = (
            f"Recorded bed capacity is {total}: {occupied} occupied and "
            f"{available} available."
            if total
            else "No bed-capacity records are available yet."
        )
        text, provider = await self.grounded_summary(
            state.query, response, text
        )

        return AgentResult(
            agent=self.name,
            summary=text,
            confidence=1.0,
            data={**response, "summary_source": provider},
        )


bed_agent = BedAgent()