import json
from typing import AsyncGenerator
from app.config import get_settings

settings = get_settings()


async def get_ai_stream(messages: list[dict]) -> AsyncGenerator[str, None]:
    provider = settings.ai_provider
    if provider == "openai":
        if not settings.openai_api_key:
            yield "Error: OpenAI API key not configured. Set OPENAI_API_KEY in backend/.env"
            return
        async for chunk in _openai_stream(messages):
            yield chunk
    elif provider == "gemini":
        if not settings.gemini_api_key:
            yield "Error: Gemini API key not configured. Set GEMINI_API_KEY in backend/.env"
            return
        async for chunk in _gemini_stream(messages):
            yield chunk
    elif provider == "openrouter":
        if not settings.openrouter_api_key:
            yield "Error: OpenRouter API key not configured. Set OPENROUTER_API_KEY in backend/.env"
            return
        async for chunk in _openrouter_stream(messages):
            yield chunk
    else:
        yield f"Error: Unsupported AI provider '{provider}'. Set AI_PROVIDER to 'openai', 'gemini', or 'openrouter' in backend/.env"


async def _openai_stream(messages: list[dict]) -> AsyncGenerator[str, None]:
    import httpx

    async with httpx.AsyncClient(timeout=60) as client:
        async with client.stream(
            "POST",
            "https://api.openai.com/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {settings.openai_api_key}",
                "Content-Type": "application/json",
            },
            json={
                "model": "gpt-4o-mini",
                "messages": messages,
                "stream": True,
            },
        ) as resp:
            if resp.status_code != 200:
                error_body = await resp.aread()
                yield f"Error: OpenAI API returned HTTP {resp.status_code}: {error_body.decode()}"
                return
            has_content = False
            async for line in resp.aiter_lines():
                if line.startswith("data: "):
                    data = line[6:]
                    if data.strip() == "[DONE]":
                        break
                    try:
                        chunk = json.loads(data)
                        delta = chunk.get("choices", [{}])[0].get("delta", {})
                        content = delta.get("content", "")
                        if content:
                            has_content = True
                            yield content
                    except json.JSONDecodeError:
                        continue
            if not has_content:
                yield "Error: OpenAI returned an empty response. Check your API key and model availability."


async def _gemini_stream(messages: list[dict]) -> AsyncGenerator[str, None]:
    import httpx

    system_prompt = ""
    history = []
    last_content = ""

    for i, msg in enumerate(messages):
        if msg["role"] == "system":
            system_prompt = msg["content"]
        elif msg["role"] == "user":
            history.append({"role": "user", "parts": [{"text": msg["content"]}]})
            last_content = msg["content"]
        elif msg["role"] == "assistant":
            history.append({"role": "model", "parts": [{"text": msg["content"]}]})

    contents = history if history else [{"role": "user", "parts": [{"text": last_content or "Hello"}]}]

    body = {"contents": contents}
    if system_prompt:
        body["system_instruction"] = {"parts": [{"text": system_prompt}]}

    async with httpx.AsyncClient(timeout=60) as client:
        async with client.stream(
            "POST",
            f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:streamGenerateContent?key={settings.gemini_api_key}",
            headers={"Content-Type": "application/json"},
            json=body,
        ) as resp:
            if resp.status_code != 200:
                error_body = await resp.aread()
                yield f"Error: Gemini API returned HTTP {resp.status_code}: {error_body.decode()}"
                return
            has_content = False
            async for line in resp.aiter_lines():
                if not line.strip():
                    continue
                try:
                    data = json.loads(line)
                    candidates = data.get("candidates", [])
                    if candidates:
                        parts = candidates[0].get("content", {}).get("parts", [])
                        for part in parts:
                            text = part.get("text", "")
                            if text:
                                has_content = True
                                yield text
                except json.JSONDecodeError:
                    continue
            if not has_content:
                yield "Error: Gemini returned an empty response. Check your API key and model availability."


async def _openrouter_stream(messages: list[dict]) -> AsyncGenerator[str, None]:
    import httpx

    async with httpx.AsyncClient(timeout=60) as client:
        async with client.stream(
            "POST",
            "https://openrouter.ai/api/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {settings.openrouter_api_key}",
                "Content-Type": "application/json",
                "HTTP-Referer": "http://localhost:3000",
                "X-Title": "AI Chatbot",
            },
            json={
                "model": settings.openrouter_model,
                "messages": messages,
                "stream": True,
            },
        ) as resp:
            if resp.status_code != 200:
                error_body = await resp.aread()
                yield f"Error: OpenRouter API returned HTTP {resp.status_code}: {error_body.decode()}"
                return
            has_content = False
            async for line in resp.aiter_lines():
                if line.startswith("data: "):
                    data = line[6:]
                    if data.strip() == "[DONE]":
                        break
                    try:
                        chunk = json.loads(data)
                        delta = chunk.get("choices", [{}])[0].get("delta", {})
                        content = delta.get("content", "")
                        if content:
                            has_content = True
                            yield content
                    except json.JSONDecodeError:
                        continue
            if not has_content:
                yield "Error: OpenRouter returned an empty response. Check your API key and model availability."


def build_messages(history: list[dict], new_message: str) -> list[dict]:
    messages = [{"role": "system", "content": "You are a helpful AI assistant."}]
    for msg in history:
        messages.append({"role": msg["role"], "content": msg["content"]})
    messages.append({"role": "user", "content": new_message})
    return messages
