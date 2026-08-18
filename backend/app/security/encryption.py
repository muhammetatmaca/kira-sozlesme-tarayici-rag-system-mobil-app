# Source: teknikaltyapi.yaml → security.encryption.at_rest, security.encryption.field_level_encryption

import base64
import os
from typing import Optional
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from app.core.config import settings


class AES256GCMCipher:
    """Deterministic implementation of AES-256-GCM encryption.
    Ref: security.encryption.at_rest ("AES-256-GCM for all PII and contract text")
    Ref: security.encryption.field_level_encryption ("Phone numbers, TC Kimlik encrypted with app-level key")
    """

    def __init__(self, key_b64: Optional[str] = None):
        key_str = key_b64 or settings.APP_ENCRYPTION_KEY
        try:
            self._key = base64.b64decode(key_str)
        except Exception:
            # Fallback for 32 byte raw string if not base64
            self._key = key_str.encode("utf-8")[:32].ljust(32, b"0")

        if len(self._key) != 32:
            raise ValueError("AES-256 requires a 32-byte (256-bit) key.")
        self._aesgcm = AESGCM(self._key)

    def encrypt(self, plain_text: Optional[str]) -> Optional[str]:
        """Encrypts UTF-8 plaintext string using AES-256-GCM with a 12-byte random nonce.
        Output is formatted as: base64(nonce + ciphertext_with_tag)
        """
        if plain_text is None:
            return None
        nonce = os.urandom(12)  # 96-bit standard nonce for GCM
        data = plain_text.encode("utf-8")
        ciphertext = self._aesgcm.encrypt(nonce, data, None)
        return base64.b64encode(nonce + ciphertext).decode("utf-8")

    def decrypt(self, encrypted_payload_b64: Optional[str]) -> Optional[str]:
        """Decrypts a base64(nonce + ciphertext_with_tag) payload using AES-256-GCM."""
        if encrypted_payload_b64 is None:
            return None
        payload = base64.b64decode(encrypted_payload_b64.encode("utf-8"))
        if len(payload) < 28:  # 12-byte nonce + at least 16-byte GCM auth tag
            raise ValueError("Invalid encrypted payload length.")
        nonce = payload[:12]
        ciphertext = payload[12:]
        plain_bytes = self._aesgcm.decrypt(nonce, ciphertext, None)
        return plain_bytes.decode("utf-8")


cipher = AES256GCMCipher()
