from agents.base.agent import BaseAgent


class AgentRegistry:
    def __init__(self):
        self._agents = {}

    def register(
        self,
        agent: BaseAgent,
    ):
        self._agents[agent.name] = agent

    def get(self, name: str):
        return self._agents[name]

    def all(self):
        return self._agents
