# Source: teknikaltyapi.yaml → architecture.data_flow_analysis.step_2_ocr_async, architecture.core_services.ocr_service
# Ref: teknikaltyapi.yaml → core_services.ocr_service, database.tables.contracts

import asyncio
import logging
import uuid
from celery import shared_task
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import AsyncSessionLocal
from app.models.contract import Contract
from app.rag.ingestion import ingestion_service
from app.services.ocr_service import ocr_service

logger = logging.getLogger(__name__)


@shared_task(
    bind=True,
    max_retries=3,
    autoretry_for=(Exception,),
    retry_backoff=True,
    retry_backoff_max=60,
    retry_jitter=True,
    name="app.workers.ocr_tasks.ocr_process_task",
)
def ocr_process_task(self, contract_id_str: str, file_bytes_b64: str, filename: str) -> str:
    """Async task for Surya OCR extraction, text cleanup, and clause segmentation.
    Ref: architecture.data_flow_analysis.step_2_ocr_async
    """
    import base64
    file_bytes = base64.b64decode(file_bytes_b64)
    contract_id = uuid.UUID(contract_id_str)

    async def _async_run() -> str:
        async with AsyncSessionLocal() as session:
            # 1. Update status to 'processing'
            await session.execute(
                update(Contract)
                .where(Contract.id == contract_id)
                .values(ocr_status="processing")
            )
            await session.commit()

            # 2. Execute OCR with fallback & encoding safety
            ocr_res = await ocr_service.process_document_with_fallback(file_bytes, filename)

            extracted_text = (ocr_res.text or "").strip()
            replacement_ratio = getattr(ocr_res, "replacement_char_ratio", 0.0)
            error_code = getattr(ocr_res, "error_code", None)

            logger.info(
                "OCR completed for contract %s (filename=%s): length=%d, confidence=%.2f, replacement_ratio=%.4f, error_code=%s",
                contract_id_str,
                filename,
                len(extracted_text),
                ocr_res.confidence,
                replacement_ratio,
                error_code,
            )

            # Validation check: if text < 50 chars or replacement_ratio > 0.05 or error_code
            if len(extracted_text) < 50 or replacement_ratio > 0.05 or error_code is not None:
                error_msg = (
                    ocr_res.text
                    if error_code == "DOC_FORMAT_NOT_SUPPORTED"
                    else "Sözleşme metni okunamadı veya düşük kaliteli karakter kodlama hatası tespit edildi. Lütfen dosyanızı .docx veya PDF olarak tekrar yükleyin."
                )
                logger.error(
                    "OCR validation failed for contract %s: %s (replacement_ratio=%.4f)",
                    contract_id_str,
                    error_msg,
                    replacement_ratio,
                )
                await session.execute(
                    update(Contract)
                    .where(Contract.id == contract_id)
                    .values(
                        ocr_status="failed",
                        ocr_confidence=ocr_res.confidence,
                        extracted_text=error_msg,
                    )
                )
                await session.commit()
                return f"OCR failed for contract {contract_id_str}: {error_msg}"

            # 3. Clause segmentation
            clauses = ingestion_service.segment_clauses(extracted_text)
            clauses_data = [c.model_dump() for c in clauses]

            # 4. Save extracted text and clauses to PostgreSQL
            await session.execute(
                update(Contract)
                .where(Contract.id == contract_id)
                .values(
                    ocr_status="completed",
                    ocr_confidence=ocr_res.confidence,
                    extracted_text=extracted_text,
                    clauses_jsonb=clauses_data,
                )
            )
            await session.commit()

            # 5. Trigger next step in pipeline: step_3_rag_analysis
            from app.workers.rag_tasks import rag_analyze_task
            rag_analyze_task.delay(contract_id_str)
            return f"OCR completed for contract {contract_id_str}"

    return asyncio.run(_async_run())
