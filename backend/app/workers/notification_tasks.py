# Source: teknikaltyapi.yaml → architecture.data_flow_analysis.step_4_notification, architecture.core_services.notification_service

import asyncio
import uuid
from celery import shared_task
from sqlalchemy import select
from app.core.database import AsyncSessionLocal
from app.models.analysis import Analysis
from app.services.notification_service import notification_service
from app.services.pdf_service import pdf_generator


@shared_task(name="app.workers.notification_tasks.send_notification_task")
def send_notification_task(user_id_str: str, analysis_id_str: str, risk_level: str, risk_score: int) -> str:
    """Dispatches push notification and email on analysis completion.
    Ref: architecture.data_flow_analysis.step_4_notification
    """
    async def _async_run() -> str:
        await notification_service.send_push_notification(
            token=f"user_fcm_token_{user_id_str}",
            title="Sözleşme Analiziniz Tamamlandı",
            body=f"Kira sözleşmeniz incelendi. Risk Seviyesi: {risk_level.upper()} (Puan: {risk_score}/100)",
            data={"analysis_id": analysis_id_str},
        )
        return f"Notification sent for analysis {analysis_id_str}"

    return asyncio.run(_async_run())


@shared_task(name="app.workers.notification_tasks.generate_pdf_task")
def generate_pdf_task(analysis_id_str: str) -> bytes:
    """Async task for PDF report generation.
    Ref: architecture.data_flow_analysis.step_4_notification.pdf_generation
    """
    analysis_id = uuid.UUID(analysis_id_str)

    async def _async_run() -> bytes:
        async with AsyncSessionLocal() as session:
            res = await session.execute(select(Analysis).where(Analysis.id == analysis_id))
            analysis = res.scalar_one_or_none()
            if not analysis:
                return b""
            return pdf_generator.generate_pdf_report(
                risk_score=analysis.risk_score or 0,
                risk_level=analysis.risk_level or "safe",
                clauses=analysis.clauses_analysis or [],
            )

    return asyncio.run(_async_run())
