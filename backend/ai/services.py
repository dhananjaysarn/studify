"""AI entry points. Providers are tried in order until one answers:

  1. Gemini            (free key: GEMINI_API_KEY from https://aistudio.google.com/apikey)
  2. Any OpenAI-style  (free key from Groq / OpenRouter: AI_COMPAT_URL, AI_COMPAT_KEY, AI_COMPAT_MODEL)
  3. Pollinations      (free, no key at all, so the AI features work out of the box)

Set AI_PROVIDER=gemini (or compat / free) to force just one.
"""
import logging
import os

from .providers.gemini import GeminiProvider
from .providers.openai_compat import compat_from_env, free_keyless

log = logging.getLogger(__name__)


def _providers():
    choice = os.getenv("AI_PROVIDER", "auto").strip().lower()
    chain = []
    if choice in ("auto", "gemini") and os.getenv("GEMINI_API_KEY", "").strip():
        chain.append(GeminiProvider)
    if choice in ("auto", "compat"):
        p = compat_from_env()
        if p:
            chain.append(lambda p=p: p)
    if choice in ("auto", "free", "gemini", "compat"):
        chain.append(free_keyless)
    return chain


def _run(method: str, *args):
    errors = []
    for make in _providers():
        try:
            provider = make()
            return getattr(provider, method)(*args)
        except Exception as exc:  # noqa: BLE001 - fall through to the next provider
            errors.append(str(exc))
            log.warning("AI provider failed: %s", exc)
    raise ValueError("AI service is temporarily unavailable. " + " | ".join(errors)[:300])


def generate_ai_response(prompt: str, previous_interaction_id: str = "") -> tuple[str, str]:
    return _run("generate", prompt, previous_interaction_id)


def generate_ai_response_with_image(prompt: str, image: bytes, mime_type: str) -> str:
    return _run("generate_with_image", prompt, image, mime_type)
