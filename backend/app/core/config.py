# Source: teknikaltyapi.yaml → meta, security, database, infrastructure, rag_pipeline

from typing import List, Literal, Optional
from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application configuration loaded from environment variables.
    Ref: teknikaltyapi.yaml → meta, infrastructure.environments
    """
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

    # 1. Application & Meta (Ref: meta)
    PROJECT_NAME: str = "KiraAI"
    VERSION: str = "1.0.0"
    ENVIRONMENT: Literal["dev", "staging", "prod"] = "dev"
    DEBUG: bool = False
    API_V1_STR: str = "/api/v1"
    SLA_TARGET_UPTIME: str = "99.9%"
    ANALYSIS_P95_LATENCY_MAX_MS: int = 2000

    # 2. Database (PostgreSQL 16) (Ref: database, architecture.core_services.user_service.db)
    POSTGRES_SERVER: str = "db"
    POSTGRES_PORT: int = 5432
    POSTGRES_USER: str = "kiraai_user"
    POSTGRES_PASSWORD: str = "change_me_in_production_postgres_pass"
    POSTGRES_DB: str = "kiraai_db"
    DATABASE_URL: str = "postgresql+asyncpg://kiraai_user:change_me_in_production_postgres_pass@db:5432/kiraai_db"
    DATABASE_URL_SYNC: str = "postgresql+psycopg://kiraai_user:change_me_in_production_postgres_pass@db:5432/kiraai_db"

    # 3. Redis & Celery (Ref: architecture.core_services.ocr_service.async_queue, user_service.cache)
    REDIS_HOST: str = "redis"
    REDIS_PORT: int = 6379
    REDIS_PASSWORD: Optional[str] = None
    REDIS_URL: str = "redis://redis:6379/0"
    CELERY_BROKER_URL: str = "redis://redis:6379/1"
    CELERY_RESULT_BACKEND: str = "redis://redis:6379/2"

    # 4. Vector DB (Qdrant) (Ref: architecture.core_services.rag_engine.vector_db)
    QDRANT_HOST: str = "vector_db"
    QDRANT_PORT: int = 6333
    QDRANT_GRPC_PORT: int = 6334
    QDRANT_API_KEY: Optional[str] = None
    QDRANT_COLLECTION_NAME: str = "legal_references"
    QDRANT_PREFER_GRPC: bool = True

    # 5. RAG Pipeline & Models (Ref: architecture.core_services.rag_engine, rag_pipeline)
    TEI_EMBEDDING_URL: str = "http://tei_embeddings:8080"
    EMBEDDING_MODEL_NAME: str = "BAAI/bge-m3-multilingual"
    RERANKER_MODEL_NAME: str = "BAAI/bge-reranker-v2-m3"
    RERANKER_CROSS_ENCODER_BATCH_SIZE: int = 16

    OPENAI_API_KEY: str = "sk-placeholder"
    PRIMARY_LLM_MODEL: str = "gpt-4o-mini"
    VLLM_BASE_URL: str = "http://vllm_gpu_service:8000/v1"
    FALLBACK_LLM_MODEL: str = "Qwen2.5-72B-Instruct-AWQ"

    RAG_HYBRID_DENSE_WEIGHT: float = 0.7
    RAG_HYBRID_SPARSE_WEIGHT: float = 0.3
    RAG_TOP_K_INITIAL: int = 20
    RAG_TOP_K_FINAL: int = 5

    # 6. OCR Service (Ref: architecture.core_services.ocr_service)
    SURYA_OCR_SERVICE_URL: str = "http://ocr_service:8001"
    OCR_CONFIDENCE_THRESHOLD: float = 0.85
    OCR_MAX_RETRIES: int = 3
    AWS_TEXTRACT_REGION: str = "eu-central-1"
    AWS_ACCESS_KEY_ID: Optional[str] = None
    AWS_SECRET_ACCESS_KEY: Optional[str] = None

    # 7. S3 / Object Storage (Ref: architecture.data_flow_analysis.step_1_upload.storage)
    S3_ENDPOINT_URL: Optional[str] = None
    S3_BUCKET_NAME: str = "kiraai-contracts"
    S3_REGION: str = "eu-central-1"
    S3_ACCESS_KEY: Optional[str] = None
    S3_SECRET_KEY: Optional[str] = None
    S3_SSE_ALGORITHM: str = "AES256"

    # 8. Security & Encryption (Ref: security.encryption, security.authentication)
    APP_ENCRYPTION_KEY: str = "MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY=" # 32 bytes base64 for AES-256-GCM
    JWT_ALGORITHM: str = "RS256"
    JWT_ACCESS_TOKEN_EXPIRE_MINUTES: int = 15
    JWT_REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    JWT_PRIVATE_KEY: Optional[str] = None
    JWT_PUBLIC_KEY: Optional[str] = None

    AUTH_PROVIDER: Literal["supabase", "keycloak"] = "supabase"
    SUPABASE_URL: Optional[str] = None
    SUPABASE_ANON_KEY: Optional[str] = None
    SUPABASE_SERVICE_ROLE_KEY: Optional[str] = None

    DPO_CONTACT_EMAIL: str = "dpo@kiraai.com"
    KVKK_DATA_RETENTION_DAYS: int = 365
    KVKK_LLM_AUDIT_LOG_DAYS: int = 90

    # 9. Notifications (Ref: architecture.core_services.notification_service)
    FIREBASE_CREDENTIALS_PATH: Optional[str] = None

    # 10. Observability (Ref: infrastructure.observability)
    SENTRY_DSN: Optional[str] = None
    OTEL_EXPORTER_OTLP_ENDPOINT: Optional[str] = None
    PROMETHEUS_METRICS_ENABLED: bool = True

    # CORS Configuration (Ref: architecture.core_services.api_gateway)
    CORS_ORIGINS: List[str] = ["*"]


settings = Settings()
