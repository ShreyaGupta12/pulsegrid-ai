from agents.base.agent import BaseAgent
from agents.base.state import WorkflowState
from agents.base.types import AgentResult


class InventoryAgent(BaseAgent):

    name = "inventory"

    async def execute(
        self,
        state: WorkflowState,
    ) -> AgentResult:
        alerts = state.context.get("inventory_alerts", [])
        recommendations = state.context.get("redistribution_recommendations", [])
        if not alerts:
            summary = "No current low-stock, out-of-stock, or expiry alerts are recorded."
        else:
            summary = (
                f"{len(alerts)} current inventory alert(s) are recorded. "
                f"{len(recommendations)} same-district redistribution option(s) "
                "are available for review."
            )
        facts = {
            "inventory_alerts": alerts,
            "redistribution_recommendations": recommendations,
        }
        summary, provider = await self.grounded_summary(
            state.query, facts, summary
        )

        return AgentResult(
            agent=self.name,
            summary=summary,
            confidence=1.0,
            data={
                **facts,
                "summary_source": provider,
            },
        )
inventory_agent = InventoryAgent()