from pydantic import BaseModel


class AIRecommendation(BaseModel):
    title: str
    description: str
    priority: str


class AIInsightsResponse(BaseModel):
    summary: str
    recommendations: list[AIRecommendation]