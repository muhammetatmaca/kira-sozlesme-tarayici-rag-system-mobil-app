# Source: teknikaltyapi.yaml → testing.unit_tests.focus, security.encryption.at_rest

import pytest
from app.security.encryption import AES256GCMCipher, cipher


def test_aes_256_gcm_roundtrip() -> None:
    """Validates AES-256-GCM encryption and decryption roundtrip.
    Ref: security.encryption.at_rest ("AES-256-GCM for all PII and contract text")
    Ref: security.encryption.field_level_encryption ("Phone numbers, TC Kimlik encrypted with app-level key")
    """
    plain_text = "Gizli Kira Sözleşmesi Metni ve TCKN: 12345678901"
    encrypted_payload = cipher.encrypt(plain_text)

    assert encrypted_payload is not None
    assert encrypted_payload != plain_text
    assert len(encrypted_payload) > 28

    decrypted = cipher.decrypt(encrypted_payload)
    assert decrypted == plain_text


def test_encryption_deterministic_handling_of_none() -> None:
    """Validates None handling for nullable encrypted columns."""
    assert cipher.encrypt(None) is None
    assert cipher.decrypt(None) is None
