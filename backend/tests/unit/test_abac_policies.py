# Source: teknikaltyapi.yaml → testing.unit_tests.focus, security.authorization.model

import pytest
from app.security.abac import abac_enforcer


def test_abac_tier_permissions() -> None:
    """Validates ABAC role/tier authorization policies.
    Ref: security.authorization ("Attribute-Based Access Control (ABAC) Casbin policies")
    """
    free_user = {"subscription_tier": "free", "user_id": "u1"}
    pro_user = {"subscription_tier": "pro", "user_id": "u2"}
    enterprise_user = {"subscription_tier": "enterprise", "user_id": "u3"}

    # Standard analysis: allowed for all tiers
    assert abac_enforcer.authorize(free_user, "contract", "analyze") is True
    assert abac_enforcer.authorize(pro_user, "contract", "analyze") is True

    # Lawyer consultation / brief export: restricted to PRO & Enterprise
    assert abac_enforcer.authorize(free_user, "lawyer_service", "export_lawyer_brief") is False
    assert abac_enforcer.authorize(pro_user, "lawyer_service", "export_lawyer_brief") is True
    assert abac_enforcer.authorize(enterprise_user, "lawyer_service", "export_lawyer_brief") is True
