from agents.base.agent import BaseAgent
from agents.base.state import WorkflowState
from agents.base.types import AgentResult

class PatientAgent(BaseAgent):

    name = "patients"

    async def execute(self, state: WorkflowState):
        visits = state.context.get("weekly_visits", [])
        count = sum(item.get("visits", 0) for item in visits)
        response = {"weekly_visits": visits, "recorded_visits": count}
        summary = (
            f"{count} patient visit(s) are recorded over the last seven days."
            if count
            else "No patient visits are recorded for the last seven days."
        )
        summary, provider = await self.grounded_summary(
            state.query, response, summary
        )

        return AgentResult(
            agent=self.name,
            summary=summary,
            confidence=1.0,
            data={**response, "summary_source": provider},
        )


patient_agent = PatientAgent()