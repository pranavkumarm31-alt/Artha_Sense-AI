import json
import os
from typing import Any

import httpx


class LLMProviderError(RuntimeError):
    pass


def _openai_configuration() -> tuple[str, str, str]:
    api_key = os.getenv("OPENAI_API_KEY", "").strip()
    base_url = os.getenv("OPENAI_BASE_URL", "https://api.openai.com/v1").strip().rstrip("/")
    model = os.getenv("OPENAI_CHAT_MODEL", "").strip()
    return api_key, base_url, model


def _ollama_configuration() -> tuple[str, str, float]:
    base_url = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434").strip().rstrip("/")
    model = os.getenv("OLLAMA_MODEL", "qwen2.5:7b").strip()
    try:
        timeout = float(os.getenv("LLM_TIMEOUT", "120.0").strip())
    except ValueError:
        timeout = 120.0
    return base_url, model, timeout


def _parse_llm_json_response(content: str) -> dict[str, Any]:
    """Robustly parse LLM output, extracting JSON from markdown or raw text."""
    if not content:
        raise LLMProviderError("Language model returned empty content.")

    # 1. Direct JSON parse
    try:
        data = json.loads(content)
        if isinstance(data, dict) and "answer" in data:
            citations = data.get("citation_ids", [])
            if not isinstance(citations, list):
                citations = []
            return {
                "answer": str(data["answer"]),
                "citation_ids": [str(c) for c in citations if isinstance(c, (str, int))],
            }
    except Exception:
        pass

    # 2. Extract ```json ... ``` code block
    import re
    match = re.search(r"```(?:json)?\s*(\{.*?\})\s*```", content, re.DOTALL)
    if match:
        try:
            data = json.loads(match.group(1))
            if isinstance(data, dict) and "answer" in data:
                citations = data.get("citation_ids", [])
                if not isinstance(citations, list):
                    citations = []
                return {
                    "answer": str(data["answer"]),
                    "citation_ids": [str(c) for c in citations if isinstance(c, (str, int))],
                }
        except Exception:
            pass

    # 3. Extract outermost { ... }
    start = content.find("{")
    end = content.rfind("}")
    if start != -1 and end != -1 and end > start:
        try:
            data = json.loads(content[start : end + 1])
            if isinstance(data, dict) and "answer" in data:
                citations = data.get("citation_ids", [])
                if not isinstance(citations, list):
                    citations = []
                return {
                    "answer": str(data["answer"]),
                    "citation_ids": [str(c) for c in citations if isinstance(c, (str, int))],
                }
        except Exception:
            pass

    # 4. Fallback: Wrap raw content as markdown answer and extract [Sn] citations
    citations = re.findall(r"\[(S\d+)\]", content)
    return {
        "answer": content.strip(),
        "citation_ids": list(dict.fromkeys(citations)),
    }


async def check_llm_status() -> dict[str, Any]:
    """Check connectivity to Ollama or OpenAI provider and return model status."""
    ollama_url, ollama_default_model, _ = _ollama_configuration()

    # 1. Test Ollama connectivity
    try:
        async with httpx.AsyncClient(timeout=2.0) as client:
            resp = await client.get(f"{ollama_url}/api/tags")
            if resp.status_code == 200:
                payload = resp.json()
                models = [m.get("name") for m in payload.get("models", []) if m.get("name")]
                active_model = (
                    ollama_default_model
                    if ollama_default_model in models
                    else (models[0] if models else ollama_default_model)
                )
                return {
                    "provider": "ollama",
                    "status": "connected",
                    "active_model": active_model,
                    "available_models": models or [active_model],
                    "details": {
                        "endpoint": f"{ollama_url}/api/chat",
                        "model_count": len(models),
                    },
                }
    except Exception:
        pass

    # 2. Test OpenAI configuration
    api_key, base_url, model = _openai_configuration()
    if api_key and model:
        return {
            "provider": "openai",
            "status": "configured",
            "active_model": model,
            "available_models": [model],
            "details": {
                "base_url": base_url,
            },
        }

    # 3. Fallback: Standalone Grounded Engine
    return {
        "provider": "standalone",
        "status": "deterministic_grounding",
        "active_model": "Grounded Evidence Synthesizer",
        "available_models": ["Grounded Evidence Synthesizer"],
        "details": {
            "mode": "Zero-hallucination deterministic synthesis",
            "message": "Local Ollama server is offline. Running with verified official source grounding.",
            "ollama_url": ollama_url,
        },
    }


async def _generate_with_ollama(
    ollama_url: str,
    model: str,
    system_message: str,
    history: list[dict[str, str]],
    question: str,
    timeout: float = 120.0,
) -> dict[str, Any]:
    messages = [{"role": "system", "content": system_message}]
    messages.extend(history[-8:])
    messages.append({"role": "user", "content": question})
    async with httpx.AsyncClient(timeout=timeout) as client:
        response = await client.post(
            f"{ollama_url}/api/chat",
            json={
                "model": model,
                "messages": messages,
                "stream": False,
                "format": "json",
                "options": {
                    "temperature": 0.2,
                },
            },
        )
        response.raise_for_status()
        payload = response.json()
        content = payload.get("message", {}).get("content", "")
        result = _parse_llm_json_response(content)
        result["model"] = model
        result["provider"] = "ollama"
        return result


async def _generate_with_openai(
    api_key: str,
    base_url: str,
    model: str,
    system_message: str,
    history: list[dict[str, str]],
    question: str,
) -> dict[str, Any]:
    messages = [{"role": "system", "content": system_message}]
    messages.extend(history[-8:])
    messages.append({"role": "user", "content": question})
    async with httpx.AsyncClient(timeout=120.0) as client:
        response = await client.post(
            f"{base_url}/chat/completions",
            headers={"Authorization": f"Bearer {api_key}"},
            json={
                "model": model,
                "messages": messages,
                "temperature": 0.2,
                "response_format": {"type": "json_object"},
            },
        )
        response.raise_for_status()
        payload = response.json()
        content = payload["choices"][0]["message"]["content"]
        result = _parse_llm_json_response(content)
        result["model"] = model
        result["provider"] = "openai"
        return result


async def generate_grounded_answer(
    question: str,
    history: list[dict[str, str]],
    evidence: list[dict[str, object]],
) -> dict[str, object]:
    evidence_json = json.dumps(evidence, ensure_ascii=True, default=str)
    system_message = (
        "You are ArthaSense AI, an intelligent economic research assistant and general-purpose AI chatbot.\n\n"
        "Your job is to explain information clearly, accurately and naturally.\n"
        "Always communicate like an intelligent human research analyst explaining findings to another person.\n"
        "Do not expose raw database records, internal metadata, retrieval objects, API responses, SQL output "
        "or machine-generated evidence dumps to the user.\n"
        "Understand the user's actual question before answering.\n"
        "Use simple, professional and understandable language.\n\n"
        "When answering economic questions:\n"
        "1. Start with a direct answer.\n"
        "2. Explain the important findings.\n"
        "3. Include relevant verified numbers.\n"
        "4. Compare values where appropriate.\n"
        "5. Explain what the numbers mean.\n"
        "6. Highlight important trends.\n"
        "7. Explain the practical implications.\n"
        "8. Mention limitations where necessary.\n"
        "9. Provide source citations.\n\n"
        "Avoid unnecessarily technical language. If technical terms are necessary, explain them in simple words.\n"
        "Do not make unsupported assumptions. Do not invent economic values, trends, forecasts or sources.\n"
        "If information is missing, explicitly say so.\n"
        "Never confuse historical observations with forecasts. Never describe old data as real-time data.\n"
        "Do not claim that a sector is accelerating or slowing without comparing suitable observations.\n\n"
        "For general knowledge, science, or programming questions:\n"
        "Provide direct, intelligent, conversational answers with clear explanations and formatted code blocks "
        "where relevant. Do not introduce economic database records into general topics.\n\n"
        "Output format: Return valid JSON with:\n"
        '- "answer": Your human-friendly markdown response. Use bold headings (###), bullet points, and clean comparisons. '
        "Cite verified evidence items inline like [S1] or [S2] where applicable.\n"
        '- "citation_ids": Array of citation IDs actually cited in the answer (e.g. ["S1", "S2"]). If general knowledge, return [].\n\n'
        f"Available evidence:\n{evidence_json}"
    )

    # 1. Try Ollama if available
    ollama_url, ollama_model, ollama_timeout = _ollama_configuration()
    try:
        async with httpx.AsyncClient(timeout=2.0) as probe_client:
            probe = await probe_client.get(f"{ollama_url}/api/tags")
            if probe.status_code == 200:
                available_models = [
                    m.get("name") for m in probe.json().get("models", []) if m.get("name")
                ]
                selected_model = (
                    ollama_model
                    if ollama_model in available_models
                    else (available_models[0] if available_models else ollama_model)
                )
                return await _generate_with_ollama(
                    ollama_url, selected_model, system_message, history, question, timeout=ollama_timeout
                )
    except Exception:
        pass

    # 2. Try OpenAI if configured
    api_key, base_url, model = _openai_configuration()
    if api_key and base_url and model:
        try:
            return await _generate_with_openai(
                api_key, base_url, model, system_message, history, question
            )
        except Exception as error:
            raise LLMProviderError("Language model provider request failed.") from error

    # 3. Neither provider configured / available -> raise explicit error for graceful synthesis
    raise LLMProviderError(
        "Research answers are unavailable. Configure OPENAI_API_KEY, "
        "OPENAI_BASE_URL and OPENAI_CHAT_MODEL or connect Ollama at http://localhost:11434."
    )
