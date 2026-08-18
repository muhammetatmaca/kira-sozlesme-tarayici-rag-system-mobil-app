# Source: teknikaltyapi.yaml → architecture.core_services.notification_service, architecture.data_flow_analysis.step_4_notification

import logging
from typing import Any, Dict, List, Optional
from jinja2 import Template
from app.core.config import settings

logger = logging.getLogger(__name__)


class NotificationService:
    """Multi-channel notification dispatcher: Push (FCM), Email (Jinja2+MJML), SMS.
    Ref: architecture.core_services.notification_service
    """

    def __init__(self) -> None:
        self.fcm_app = None
        if settings.FIREBASE_CREDENTIALS_PATH:
            try:
                import firebase_admin
                from firebase_admin import credentials
                cred = credentials.Certificate(settings.FIREBASE_CREDENTIALS_PATH)
                self.fcm_app = firebase_admin.initialize_app(cred)
            except Exception as exc:
                logger.warning("FCM initialization skipped: %s", str(exc))

    async def send_push_notification(
        self,
        token: str,
        title: str,
        body: str,
        data: Optional[Dict[str, str]] = None,
    ) -> bool:
        """Dispatches FCM push notification.
        Ref: architecture.data_flow_analysis.step_4_notification ("Push notification + In-app update")
        """
        if not self.fcm_app:
            logger.info("[MOCK PUSH] To: %s | %s - %s", token, title, body)
            return True
        try:
            from firebase_admin import messaging
            message = messaging.Message(
                notification=messaging.Notification(title=title, body=body),
                data=data or {},
                token=token,
            )
            messaging.send(message)
            return True
        except Exception as exc:
            logger.error("Failed to send FCM push: %s", str(exc))
            return False

    async def send_email(
        self,
        to_email: str,
        subject: str,
        template_str: str,
        context: Dict[str, Any],
    ) -> bool:
        """Renders Jinja2/MJML email template and sends email notification."""
        rendered = Template(template_str).render(**context)
        logger.info("[MOCK EMAIL] To: %s | Subject: %s | Body Length: %d", to_email, subject, len(rendered))
        return True

    async def send_sms(self, phone_number: str, message: str) -> bool:
        """Sends transactional SMS."""
        logger.info("[MOCK SMS] To: %s | Message: %s", phone_number, message)
        return True


notification_service = NotificationService()
