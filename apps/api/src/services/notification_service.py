import httpx
from sqlalchemy.ext.asyncio import AsyncSession

from src.repositories.notification_repository import NotificationRepository


TARGET_RECIPIENT_EMAIL = "thotaadinarayana02@gmail.com"


class NotificationService:
    @staticmethod
    async def submit_contact_inquiry(
        db: AsyncSession,
        *,
        name: str,
        email: str,
        subject: str,
        message: str,
    ) -> dict:
        dispatched = False
        try:
            async with httpx.AsyncClient(timeout=8.0) as client:
                resp = await client.post(
                    f"https://formsubmit.co/ajax/{TARGET_RECIPIENT_EMAIL}",
                    headers={"Content-Type": "application/json", "Accept": "application/json"},
                    json={
                        "name": name.strip(),
                        "email": email.strip(),
                        "_replyto": email.strip(),
                        "_subject": f"[MEDHA-ONE Contact] {subject} from {name.strip()}",
                        "inquiry_category": subject,
                        "message": message.strip(),
                        "_template": "table",
                        "_captcha": "false",
                    },
                )
                dispatched = resp.status_code == 200
        except Exception:
            dispatched = False

        record = await NotificationRepository.create_contact_message(
            db,
            name=name,
            email=email,
            subject=subject,
            message=message,
            status="sent_to_email" if dispatched else "recorded_for_delivery",
        )
        return {
            "success": True,
            "id": record.id,
            "recipient": TARGET_RECIPIENT_EMAIL,
            "email_dispatched": dispatched,
            "message": f"Inquiry recorded and routed to {TARGET_RECIPIENT_EMAIL}.",
        }
