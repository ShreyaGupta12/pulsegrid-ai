from agents.base.agent import BaseAgent
from agents.base.state import WorkflowState
from agents.base.types import AgentResult

from app.services.ai_service import ai_service
from prompts.inventory import SYSTEM_PROMPT


class InventoryAgent(BaseAgent):

    name = "inventory"

    async def execute(
        self,
        state: WorkflowState,
    ) -> AgentResult:

        prompt = f"""
        {SYSTEM_PROMPT}

        User request:

        {state.query}
        """

        response = ai_service.generate_json(prompt)

        print("\n========== GEMINI RESPONSE ==========")
        print(response)
        print("=====================================\n")

        summary = "No recommendation"

        recommendation = response.get("recommendation")

        if isinstance(recommendation, dict):
            summary = recommendation.get("action", summary)

        elif isinstance(recommendation, str):
            summary = recommendation

        elif isinstance(response.get("recommendations"), list):
            recs = response["recommendations"]
            if recs and isinstance(recs[0], dict):
                summary = recs[0].get("action", summary)

        elif isinstance(response.get("action_plan"), dict):
            summary = response["action_plan"].get(
                "recommendation",
                summary,
            )

        return AgentResult(
            agent=self.name,
            summary=summary,
            confidence=response.get("confidence", 0.95),
            data=response,
        )
inventory_agent = InventoryAgent()