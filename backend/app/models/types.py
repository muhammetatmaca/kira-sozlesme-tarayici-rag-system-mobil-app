# Source: teknikaltyapi.yaml → security.encryption.field_level_encryption, security.encryption.at_rest

from typing import Any, Optional
from sqlalchemy import String, Text, TypeDecorator
from app.security.encryption import cipher


class EncryptedString(TypeDecorator[str]):
    """SQLAlchemy TypeDecorator for field-level AES-256-GCM encryption.
    Ref: security.encryption.field_level_encryption ("Phone numbers, TC Kimlik (if stored) encrypted with app-level key")
    """
    impl = String
    cache_ok = True

    def process_bind_param(self, value: Optional[str], dialect: Any) -> Optional[str]:
        if value is None:
            return None
        return cipher.encrypt(value)

    def process_result_value(self, value: Optional[str], dialect: Any) -> Optional[str]:
        if value is None:
            return None
        return cipher.decrypt(value)


class EncryptedText(TypeDecorator[str]):
    """SQLAlchemy TypeDecorator for text-level AES-256-GCM encryption at rest.
    Ref: database.tables.contracts.extracted_text ("Encrypted at rest")
    Ref: security.encryption.at_rest ("AES-256-GCM for all PII and contract text")
    """
    impl = Text
    cache_ok = True

    def process_bind_param(self, value: Optional[str], dialect: Any) -> Optional[str]:
        if value is None:
            return None
        return cipher.encrypt(value)

    def process_result_value(self, value: Optional[str], dialect: Any) -> Optional[str]:
        if value is None:
            return None
        return cipher.decrypt(value)
