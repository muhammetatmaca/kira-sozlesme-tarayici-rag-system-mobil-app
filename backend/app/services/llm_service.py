# Source: teknikaltyapi.yaml → architecture.core_services.rag_engine.llm_primary, llm_fallback

import json
import logging
from typing import Any, Dict, List, Optional
import httpx
try:
    from openai import AsyncOpenAI
except ImportError:
    AsyncOpenAI = None  # type: ignore
from app.core.config import settings

logger = logging.getLogger(__name__)


class Tuple_LLM_Result:
    def __init__(self, raw_json: Dict[str, Any], model_used: str, tokens_used: int):
        self.raw_json = raw_json
        self.model_used = model_used
        self.tokens_used = tokens_used


class LLMService:
    """Multi-provider LLM Client: GPT-4o-mini Primary + Qwen2.5-72B Fallback.
    Ref: architecture.core_services.rag_engine.llm_primary ("GPT-4o-mini (Structured Output Mode)")
    Ref: architecture.core_services.rag_engine.llm_fallback ("Qwen2.5-72B-Instruct-AWQ (Self-hosted vLLM)")
    """

    def __init__(self) -> None:
        self.openai_client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY) if AsyncOpenAI else None
        self.primary_model = settings.PRIMARY_LLM_MODEL
        self.fallback_model = settings.FALLBACK_LLM_MODEL
        self.vllm_base_url = settings.VLLM_BASE_URL

    async def generate_structured(
        self,
        system_prompt: str,
        user_prompt: str,
        schema_class: Any,
    ) -> Tuple_LLM_Result:
        # 1. Try Primary: GPT-4o-mini with Structured Output
        try:
            response = await self.openai_client.beta.chat.completions.parse(
                model=self.primary_model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt},
                ],
                response_format=schema_class,
                temperature=0.0,  # Deterministic output
                timeout=10.0,
            )
            parsed = response.choices[0].message.parsed
            tokens = response.usage.total_tokens if response.usage else 0
            return Tuple_LLM_Result(
                raw_json=parsed.model_dump() if parsed else {},
                model_used=self.primary_model,
                tokens_used=tokens,
            )
        except Exception as primary_exc:
            logger.warning("Primary LLM (%s) failed: %s. Attempting fallback...", self.primary_model, str(primary_exc))

        # 2. Try Fallback: Qwen2.5-72B via vLLM
        try:
            async with httpx.AsyncClient(timeout=15.0) as http_client:
                vllm_payload = {
                    "model": self.fallback_model,
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt},
                    ],
                    "response_format": {"type": "json_object"},
                    "temperature": 0.0,
                }
                vllm_resp = await http_client.post(
                    f"{settings.VLLM_BASE_URL}/chat/completions",
                    json=vllm_payload,
                )
                if vllm_resp.status_code == 200:
                    data = vllm_resp.json()
                    content = data["choices"][0]["message"]["content"]
                    parsed_json = json.loads(content)
                    tokens = data.get("usage", {}).get("total_tokens", 0)
                    return Tuple_LLM_Result(
                        raw_json=parsed_json,
                        model_used=self.fallback_model,
                        tokens_used=tokens,
                    )
        except Exception as fallback_exc:
            logger.error("Fallback LLM (%s) failed: %s", self.fallback_model, str(fallback_exc))

        # 3. Deterministic safe default return if both services unavailable
        return Tuple_LLM_Result(
            raw_json={
                "clause_id": "unknown",
                "risk_level": "warning",
                "risk_score": 50,
                "plain_language_explanation": "Yeterli yasal dayanak bulunamadı",
                "legal_references": [],
                "suggested_revision": None,
                "confidence": 0.5,
                "citations_verified": False,
            },
            model_used="deterministic_fallback",
            tokens_used=0,
        )


llm_service = LLMService()
