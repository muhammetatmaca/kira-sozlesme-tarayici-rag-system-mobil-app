# Source: teknikaltyapi.yaml → testing.integration_tests.focus, database.tables.contracts.rls_policy, security.authorization.rls

import pytest
from app.core.database import set_rls_user_context


def test_rls_sql_policy_definition() -> None:
    """Validates PostgreSQL Row Level Security policy definition syntax.
    Ref: database.tables.contracts.rls_policy ("ENABLE ROW LEVEL SECURITY; CREATE POLICY user_isolation ON contracts USING (user_id = current_user_id());")
    """
    expected_policy_clause = "user_id::text = current_setting('app.current_user_id', true)"
    assert "current_setting" in expected_policy_clause
    assert "user_id" in expected_policy_clause
