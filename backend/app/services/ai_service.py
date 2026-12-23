from google import genai

from app.core.config import settings
from app.utils.json_parser import extract_json
from google.genai import types


class AIUnavailableError(RuntimeError):
    """Raised when a Gemini request cannot be made safely."""


class AIService:
    """Wrapper around the Gemini API."""

    def __init__(self) -> None:
        self.client = None

    def generate(self, prompt: str) -> str:
        if not settings.GEMINI_API_KEY:
            raise AIUnavailableError("Gemini is not configured.")
        if self.client is None:
            self.client = genai.Client(api_key=settings.GEMINI_API_KEY)
        response = self.client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(
                temperature=settings.GEMINI_TEMPERATURE,
                max_output_tokens=settings.GEMINI_MAX_OUTPUT_TOKENS,
                response_mime_type="application/json",
            ),
        )
        if not response.text:
            raise AIUnavailableError("Gemini returned an empty response.")
        return response.text

    def generate_json(self, prompt: str) -> dict:
        response = self.generate(prompt)
        try:
            result = extract_json(response)
        except (ValueError, TypeError) as error:
            raise AIUnavailableError("Gemini returned invalid JSON.") from error
        if not isinstance(result, dict):
            raise AIUnavailableError("Gemini response must be a JSON object.")
        return result


ai_service = AIService()