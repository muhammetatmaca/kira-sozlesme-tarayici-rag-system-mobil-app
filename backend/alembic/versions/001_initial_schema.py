# Source: teknikaltyapi.yaml → database.tables, database.migrations, security.authorization.rls

"""initial_schema

Revision ID: 001_initial_schema
Revises: 
Create Date: 2026-08-17 00:00:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = '001_initial_schema'
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. Enable required PostgreSQL extensions
    op.execute("CREATE EXTENSION IF NOT EXISTS \"uuid-ossp\";")
    op.execute("CREATE EXTENSION IF NOT EXISTS \"pgcrypto\";")

    # 2. Create users table (Ref: database.tables.users)
    op.create_table(
        'users',
        sa.Column('id', postgresql.UUID(as_uuid=True), server_default=sa.text('gen_random_uuid()'), nullable=False),
        sa.Column('email', sa.String(length=255), nullable=False),
        sa.Column('phone', sa.String(length=255), nullable=True),
        sa.Column('subscription_tier', sa.Enum('free', 'pro', 'enterprise', name='subscription_tier_enum'), server_default=sa.text("'free'"), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('deleted_at', sa.DateTime(timezone=True), nullable=True),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('email')
    )
    op.create_index('idx_users_email', 'users', ['email'], unique=False)
    op.create_index('idx_users_subscription', 'users', ['subscription_tier'], unique=False)

    # 3. Create contracts table (Ref: database.tables.contracts)
    op.create_table(
        'contracts',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('user_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('s3_key', sa.String(length=500), nullable=False),
        sa.Column('original_filename', sa.String(length=255), nullable=True),
        sa.Column('mime_type', sa.String(length=50), nullable=True),
        sa.Column('file_size_bytes', sa.BigInteger(), nullable=True),
        sa.Column('ocr_status', sa.Enum('pending', 'processing', 'completed', 'failed', name='ocr_status_enum'), server_default=sa.text("'pending'"), nullable=False),
        sa.Column('ocr_confidence', sa.Numeric(precision=3, scale=2), nullable=True),
        sa.Column('extracted_text', sa.Text(), nullable=True),
        sa.Column('clauses_jsonb', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('idx_contracts_user_id', 'contracts', ['user_id'], unique=False)
    op.create_index('idx_contracts_ocr_status', 'contracts', ['ocr_status'], unique=False)
    op.create_index('idx_contracts_clauses', 'contracts', ['clauses_jsonb'], unique=False, postgresql_using='gin')

    # Row Level Security Policy on contracts table (Ref: database.tables.contracts.rls_policy)
    op.execute("ALTER TABLE contracts ENABLE ROW LEVEL SECURITY;")
    op.execute("""
        DO $$
        BEGIN
            IF NOT EXISTS (
                SELECT 1 FROM pg_policies WHERE tablename = 'contracts' AND policyname = 'user_isolation'
            ) THEN
                CREATE POLICY user_isolation ON contracts
                USING (user_id::text = current_setting('app.current_user_id', true));
            END IF;
        END $$;
    """)

    # 4. Create analyses table (Ref: database.tables.analyses)
    op.create_table(
        'analyses',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('contract_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('risk_score', sa.SmallInteger(), nullable=True),
        sa.Column('risk_level', sa.Enum('safe', 'warning', 'critical', name='risk_level_enum'), nullable=True),
        sa.Column('clauses_analysis', postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column('llm_model_used', sa.String(length=50), nullable=True),
        sa.Column('tokens_used', sa.Integer(), nullable=True),
        sa.Column('latency_ms', sa.Integer(), nullable=True),
        sa.Column('guardrail_passed', sa.Boolean(), server_default=sa.text('true'), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.CheckConstraint('risk_score BETWEEN 0 AND 100', name='chk_analyses_risk_score_range'),
        sa.ForeignKeyConstraint(['contract_id'], ['contracts.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('idx_analyses_contract_id', 'analyses', ['contract_id'], unique=False)
    op.create_index('idx_analyses_risk_level', 'analyses', ['risk_level'], unique=False)
    op.create_index('idx_analyses_clauses', 'analyses', ['clauses_analysis'], unique=False, postgresql_using='gin')

    # 5. Create legal_references table (Ref: database.tables.legal_references)
    op.create_table(
        'legal_references',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('source_type', sa.Enum('tbk', 'yargitay', 'hakem', 'doktrin', name='legal_source_type_enum'), nullable=False),
        sa.Column('article_number', sa.String(length=20), nullable=True),
        sa.Column('title', sa.String(length=500), nullable=False),
        sa.Column('content', sa.Text(), nullable=False),
        sa.Column('effective_date', sa.Date(), nullable=True),
        sa.Column('repealed', sa.Boolean(), server_default=sa.text('false'), nullable=False),
        sa.Column('embedding_id', sa.String(length=100), nullable=True),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('idx_legal_source_article', 'legal_references', ['source_type', 'article_number'], unique=False)
    op.create_index('idx_legal_effective_date', 'legal_references', ['effective_date'], unique=False)

    # 6. Create audit_logs table partitioned by timestamp (Ref: database.tables.audit_logs)
    op.execute("""
        CREATE TABLE audit_logs (
            id BIGSERIAL,
            user_id UUID,
            action VARCHAR(100) NOT NULL,
            resource_type VARCHAR(50),
            resource_id UUID,
            ip_address INET,
            user_agent TEXT,
            metadata JSONB,
            timestamp TIMESTAMPTZ NOT NULL DEFAULT now(),
            PRIMARY KEY (id, timestamp)
        ) PARTITION BY RANGE (timestamp);
    """)
    op.execute("CREATE INDEX idx_audit_logs_user_action ON audit_logs (user_id, action);")
    op.execute("CREATE INDEX idx_audit_logs_timestamp ON audit_logs (timestamp);")

    # Create initial monthly partition for 2026
    op.execute("""
        CREATE TABLE IF NOT EXISTS audit_logs_y2026m08 PARTITION OF audit_logs
        FOR VALUES FROM ('2026-08-01 00:00:00+00') TO ('2026-09-01 00:00:00+00');
    """)


def downgrade() -> None:
    op.execute("DROP TABLE IF EXISTS audit_logs CASCADE;")
    op.drop_table('legal_references')
    op.drop_table('analyses')
    op.drop_table('contracts')
    op.drop_table('users')
    op.execute("DROP TYPE IF EXISTS legal_source_type_enum;")
    op.execute("DROP TYPE IF EXISTS risk_level_enum;")
    op.execute("DROP TYPE IF EXISTS ocr_status_enum;")
    op.execute("DROP TYPE IF EXISTS subscription_tier_enum;")
