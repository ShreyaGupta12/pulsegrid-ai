from google import genai

from app.core.config import settings
from app.utils.json_parser import extract_json
from google.genai import types

class AIService:
    """Wrapper around the Gemini API."""

    def __init__(self) -> None:
        self.client = genai.Client(api_key=settings.GEMINI_API_KEY)

    def generate(self, prompt: str) -> str:
        response = self.client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(
                temperature=settings.GEMINI_TEMPERATURE,
                max_output_tokens=settings.GEMINI_MAX_OUTPUT_TOKENS,
                response_mime_type="application/json",
            ),
        )
        return response.text

    def generate_json(self, prompt: str) -> dict:
        response = self.generate(prompt)
        return extract_json(response)


ai_service = AIService()