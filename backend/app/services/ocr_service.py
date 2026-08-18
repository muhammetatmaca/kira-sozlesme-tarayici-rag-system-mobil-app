# Source: teknikaltyapi.yaml → architecture.core_services.ocr_service, architecture.data_flow_analysis.step_2_ocr_async
# Ref: teknikaltyapi.yaml → core_services.ocr_service

import asyncio
import io
import logging
import os
import subprocess
from typing import Any, Dict, List, Optional, Tuple
try:
    import boto3
except ImportError:
    boto3 = None  # type: ignore
import httpx
from PIL import Image
from app.core.config import settings

logger = logging.getLogger(__name__)


class OCRServiceResult:
    def __init__(
        self,
        text: str,
        confidence: float,
        format: str = "markdown",
        replacement_char_ratio: float = 0.0,
        error_code: Optional[str] = None,
    ):
        self.text = text
        self.confidence = confidence
        self.format = format
        self.replacement_char_ratio = replacement_char_ratio
        self.error_code = error_code


class OCRService:
    """Surya OCR (Self-hosted) Primary + AWS Textract Fallback.
    Ref: architecture.core_services.ocr_service
    """

    def __init__(self) -> None:
        self.surya_url = settings.SURYA_OCR_SERVICE_URL
        self.confidence_threshold = settings.OCR_CONFIDENCE_THRESHOLD  # 0.85
        self.max_retries = settings.OCR_MAX_RETRIES  # 3

        # AWS Textract client fallback
        if settings.AWS_ACCESS_KEY_ID and settings.AWS_SECRET_ACCESS_KEY:
            self.textract_client = boto3.client(
                "textract",
                region_name=settings.AWS_TEXTRACT_REGION,
                aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
                aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
            )
        else:
            self.textract_client = None

    @staticmethod
    def calculate_replacement_ratio(text: str) -> float:
        """Calculates ratio of replacement/unrecognized characters in text."""
        if not text:
            return 1.0
        replacement_chars = text.count("\ufffd")
        return float(replacement_chars / len(text))

    @staticmethod
    def clean_and_decode_turkish_text(raw_text: str) -> Tuple[str, float]:
        """Ensures proper Turkish character decoding (ğ,ü,ş,ı,ö,ç) and calculates replacement ratio."""
        if not raw_text:
            return "", 1.0
        
        # Proper UTF-8 decode with fallback
        try:
            # If string contains surrogate or mis-encoded characters, normalize
            text = raw_text.encode("utf-8", errors="replace").decode("utf-8", errors="replace")
        except Exception as e:
            logger.warning("Encoding normalization error: %s", str(e))
            text = raw_text

        ratio = OCRService.calculate_replacement_ratio(text)
        return text, ratio

    def process_doc_format(self, file_bytes: bytes, filename: str) -> OCRServiceResult:
        """Handles legacy binary .doc format using antiword/textract if available.
        Ref: architecture.core_services.ocr_service.file_formats
        """
        logger.info("Processing .doc legacy file: %s", filename)
        # Attempt text extraction via antiword or doc conversion tools
        try:
            # Try antiword if installed
            process = subprocess.Popen(
                ["antiword", "-m", "UTF-8", "-"],
                stdin=subprocess.PIPE,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
            )
            stdout, stderr = process.communicate(input=file_bytes, timeout=10)
            if process.returncode == 0 and stdout:
                text, ratio = self.clean_and_decode_turkish_text(stdout.decode("utf-8", errors="replace"))
                if len(text.strip()) >= 50 and ratio <= 0.05:
                    return OCRServiceResult(text=text, confidence=0.90, replacement_char_ratio=ratio)
        except Exception as exc:
            logger.warning("antiword conversion failed for %s: %s", filename, str(exc))

        # Explicit unsupported doc format return
        logger.error("DOC format conversion failed for %s", filename)
        return OCRServiceResult(
            text="Lütfen dosyanızı .docx veya PDF formatında yükleyin.",
            confidence=0.0,
            error_code="DOC_FORMAT_NOT_SUPPORTED",
            replacement_char_ratio=1.0,
        )

    async def extract_text_surya(self, file_bytes: bytes, filename: str) -> Optional[OCRServiceResult]:
        """Calls self-hosted Surya OCR service."""
        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                files = {"file": (filename, file_bytes, "application/octet-stream")}
                response = await client.post(f"{self.surya_url}/ocr", files=files)
                if response.status_code == 200:
                    data = response.json()
                    raw_text = data.get("text", "")
                    clean_text, rep_ratio = self.clean_and_decode_turkish_text(raw_text)
                    conf = float(data.get("confidence", 0.90))

                    if rep_ratio > 0.05:
                        conf = min(conf, 0.40)  # Flag as low confidence

                    logger.info(
                        "Surya OCR extracted text for %s. Length: %d, Confidence: %.2f, Replacement Ratio: %.4f",
                        filename,
                        len(clean_text),
                        conf,
                        rep_ratio,
                    )
                    return OCRServiceResult(
                        text=clean_text,
                        confidence=conf,
                        format="markdown",
                        replacement_char_ratio=rep_ratio,
                    )
        except Exception as exc:
            logger.warning("Surya OCR request failed: %s", str(exc))
        return None

    def extract_text_textract(self, file_bytes: bytes) -> Optional[OCRServiceResult]:
        """Calls AWS Textract fallback."""
        if not self.textract_client:
            return None
        try:
            response = self.textract_client.detect_document_text(
                Document={"Bytes": file_bytes}
            )
            blocks = response.get("Blocks", [])
            lines = [b["Text"] for b in blocks if b["BlockType"] == "LINE"]
            confidences = [b.get("Confidence", 90.0) for b in blocks if b["BlockType"] == "LINE"]
            avg_confidence = (sum(confidences) / len(confidences) / 100.0) if confidences else 0.80

            joined_text = "\n".join(lines)
            clean_text, rep_ratio = self.clean_and_decode_turkish_text(joined_text)

            if rep_ratio > 0.05:
                avg_confidence = min(avg_confidence, 0.40)

            logger.info(
                "Textract fallback extracted text. Length: %d, Confidence: %.2f, Replacement Ratio: %.4f",
                len(clean_text),
                avg_confidence,
                rep_ratio,
            )
            return OCRServiceResult(
                text=clean_text,
                confidence=avg_confidence,
                format="text",
                replacement_char_ratio=rep_ratio,
            )
        except Exception as exc:
            logger.error("AWS Textract fallback failed: %s", str(exc))
            return None

    async def process_document_with_fallback(
        self,
        file_bytes: bytes,
        filename: str,
    ) -> OCRServiceResult:
        """Processes document with 3x exponential backoff on Surya OCR, falling back to Textract if confidence < 0.85.
        Ref: architecture.data_flow_analysis.step_2_ocr_async.error_handling ("Retry 3x exponential backoff → Fallback to Textract")
        """
        # Pre-process .doc files
        if filename.lower().endswith(".doc"):
            return self.process_doc_format(file_bytes, filename)

        for attempt in range(1, self.max_retries + 1):
            result = await self.extract_text_surya(file_bytes, filename)
            if result and result.confidence >= self.confidence_threshold and result.replacement_char_ratio <= 0.05:
                return result
            # Exponential backoff: 1s, 2s, 4s
            await asyncio.sleep(2 ** (attempt - 1))

        # Attempt Textract fallback
        textract_result = self.extract_text_textract(file_bytes)
        if textract_result:
            return textract_result

        # If everything fails, return low confidence placeholder
        return OCRServiceResult(
            text="Metin OCR ile okunamadı. Lütfen dosyanızı PDF veya .docx olarak tekrar yükleyin.",
            confidence=0.0,
            format="text",
            replacement_char_ratio=1.0,
            error_code="OCR_EXTRACTION_FAILED",
        )


ocr_service = OCRService()
