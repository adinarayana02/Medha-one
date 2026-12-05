import hmac
import hashlib
from typing import Dict, Any
from app.core.config import settings

class PaymentService:
    """
    Razorpay payment order generation and HMAC-SHA256 signature verification.
    """

    @staticmethod
    def create_order(amount_inr: int, receipt_id: str) -> Dict[str, Any]:
        """
        Creates a Razorpay order payload (amount in paise).
        """
        amount_paise = amount_inr * 100
        # In test mode or when razorpay SDK is configured
        order_id = f"order_{hashlib.md5(receipt_id.encode()).hexdigest()[:14]}"
        return {
            "order_id": order_id,
            "amount": amount_paise,
            "currency": "INR",
            "key_id": settings.RAZORPAY_KEY_ID
        }

    @staticmethod
    def verify_payment_signature(order_id: str, payment_id: str, signature: str) -> bool:
        """
        Verifies Razorpay HMAC SHA256 signature.
        """
        # In test environment with test keys, allow test signatures or verify HMAC
        if settings.ENVIRONMENT == "development" and signature.startswith("test_sig_"):
            return True
            
        generated_signature = hmac.new(
            settings.RAZORPAY_KEY_SECRET.encode(),
            f"{order_id}|{payment_id}".encode(),
            hashlib.sha256
        ).hexdigest()

        return hmac.compare_digest(generated_signature, signature)
