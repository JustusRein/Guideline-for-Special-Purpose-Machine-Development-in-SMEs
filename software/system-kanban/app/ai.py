"""Optional built-in assistant.

Works with any OpenAI-compatible chat API, for example a model operated on premises
(Ollama, LM Studio, vLLM) or a cloud service. Configure with:

    SK_LLM_BASE_URL   e.g. http://localhost:11434/v1   (required)
    SK_LLM_MODEL      e.g. llama3.1                    (required)
    SK_LLM_API_KEY    API key, if the service needs one
"""
import json
import os
import urllib.error
import urllib.request

from fastapi import HTTPException

SYSTEM_PROMPT = (
    "You are the project assistant of a System-Kanban board for the development of a special-purpose machine. "
    "The board follows a development guideline: columns are the subsystems of the system structure, tags show the status, "
    "and every card documents its element as concept, iterations, and released version. "
    "Answer only on the basis of the project context below. If the context does not contain the answer, say so. "
    "Be concise and refer to subsystems, cards, and requirement numbers by name. Answer in the language of the question.\n\n"
    "PROJECT CONTEXT\n===============\n"
)


def _cfg():
    return (os.environ.get("SK_LLM_BASE_URL", "").rstrip("/"), os.environ.get("SK_LLM_MODEL", ""),
            os.environ.get("SK_LLM_API_KEY", ""))


def llm_configured() -> bool:
    base, model, _ = _cfg()
    return bool(base and model)


def ask(context: str, question: str, history: list) -> str:
    base, model, key = _cfg()
    if not (base and model):
        raise HTTPException(400, "No language model configured (set SK_LLM_BASE_URL and SK_LLM_MODEL).")
    messages = [{"role": "system", "content": SYSTEM_PROMPT + context}]
    for h in history[-10:]:
        if isinstance(h, dict) and h.get("role") in ("user", "assistant") and isinstance(h.get("content"), str):
            messages.append({"role": h["role"], "content": h["content"][:4000]})
    messages.append({"role": "user", "content": question})
    body = json.dumps({"model": model, "messages": messages, "temperature": 0.2}).encode()
    req = urllib.request.Request(f"{base}/chat/completions", data=body, headers={"Content-Type": "application/json"})
    if key:
        req.add_header("Authorization", f"Bearer {key}")
    try:
        with urllib.request.urlopen(req, timeout=int(os.environ.get("SK_LLM_TIMEOUT", "120"))) as r:
            data = json.loads(r.read())
        return data["choices"][0]["message"]["content"]
    except urllib.error.HTTPError as e:
        raise HTTPException(502, f"Language model returned {e.code}: {e.read()[:300].decode(errors='replace')}")
    except (urllib.error.URLError, TimeoutError, KeyError, ValueError) as e:
        raise HTTPException(502, f"Language model not reachable: {e}")
