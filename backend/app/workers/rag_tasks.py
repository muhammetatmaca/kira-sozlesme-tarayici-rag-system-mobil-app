# Source: teknikaltyapi.yaml → architecture.data_flow_analysis.step_3_rag_analysis, rag_pipeline

import asyncio
import time
import uuid
from celery import shared_task
from sqlalchemy import select
from app.core.database import AsyncSessionLocal
from app.models.analysis import Analysis
from app.models.contract import Contract
from app.models.legal_reference import LegalReference
from app.rag.generation import rag_engine
from app.schemas.contract import ContractClauseItem


@shared_task(
    bind=True,
    max_retries=2,
    autoretry_for=(Exception,),
    name="app.workers.rag_tasks.rag_analyze_task",
)
def rag_analyze_task(self, contract_id_str: str) -> str:
    """Async task for Legal Clause Analysis, Risk Scoring, and Citation Grounding.
    Ref: architecture.data_flow_analysis.step_3_rag_analysis
    """
    contract_id = uuid.UUID(contract_id_str)

    async def _async_run() -> str:
        start_time = time.time()
        async with AsyncSessionLocal() as session:
            # 1. Fetch contract
            contract_res = await session.execute(
                select(Contract).where(Contract.id == contract_id)
            )
            contract = contract_res.scalar_one_or_none()
            if not contract or not contract.clauses_jsonb:
                return f"Contract {contract_id_str} has no segmented clauses"

            # 2. Fetch legal corpus from database
            legal_res = await session.execute(select(LegalReference))
            legal_refs = legal_res.scalars().all()
            legal_corpus = [
                {
                    "id": str(lr.id),
                    "source_type": lr.source_type,
                    "article_number": lr.article_number,
                    "title": lr.title,
                    "content": lr.content,
                }
                for lr in legal_refs
            ]

            clause_items = [ContractClauseItem.model_validate(c) for c in contract.clauses_jsonb]
            analyses_results = []
            total_tokens = 0
            model_used = "gpt-4o-mini"
            all_guardrails_passed = True

            for clause in clause_items:
                analysis, m_used, tokens = await rag_engine.analyze_clause(clause, legal_corpus)
                analyses_results.append(analysis.model_dump())
                total_tokens += tokens
                model_used = m_used
                if not analysis.citations_verified:
                    all_guardrails_passed = False

            # Calculate aggregated risk score
            if analyses_results:
                avg_score = int(sum(c["risk_score"] for c in analyses_results) / len(analyses_results))
            else:
                avg_score = 0

            # Determine risk level
            if avg_score >= 70:
                risk_lvl = "critical"
            elif avg_score >= 35:
                risk_lvl = "warning"
            else:
                risk_lvl = "safe"

            latency_ms = int((time.time() - start_time) * 1000)

            # 3. Store in analyses table
            analysis_record = Analysis(
                id=uuid.uuid4(),
                contract_id=contract_id,
                risk_score=avg_score,
                risk_level=risk_lvl,
                clauses_analysis=analyses_results,
                llm_model_used=model_used,
                tokens_used=total_tokens,
                latency_ms=latency_ms,
                guardrail_passed=all_guardrails_passed,
            )
            session.add(analysis_record)
            await session.commit()

            # 4. Trigger step_4_notification
            from app.workers.notification_tasks import send_notification_task
            send_notification_task.delay(str(contract.user_id), str(analysis_record.id), risk_lvl, avg_score)

            return f"Analysis {analysis_record.id} completed for contract {contract_id_str}"

    return asyncio.run(_async_run())
