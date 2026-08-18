# Source: teknikaltyapi.yaml → architecture.core_services.ocr_service.async_queue, notification_service

from celery import Celery
from app.core.config import settings

celery_app = Celery(
    "kiraai_worker",
    broker=settings.CELERY_BROKER_URL,
    backend=settings.CELERY_RESULT_BACKEND,
    include=[
        "app.workers.ocr_tasks",
        "app.workers.rag_tasks",
        "app.workers.notification_tasks",
    ],
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
    task_routes={
        "app.workers.ocr_tasks.*": {"queue": "ocr_queue"},
        "app.workers.rag_tasks.*": {"queue": "rag_queue"},
        "app.workers.notification_tasks.*": {"queue": "notification_queue"},
    },
    task_acks_late=True,
    task_reject_on_worker_lost=True,
)
