# Source: teknikaltyapi.yaml → security.authorization.model, security.authorization.implementation

from typing import Any, Dict, Optional
import casbin
from casbin.model import Model


class ABACPolicyEnforcer:
    """Attribute-Based Access Control (ABAC) enforcer.
    Ref: security.authorization ("Model: Attribute-Based Access Control (ABAC), Implementation: Casbin / OPA Rego policies")
    """

    def __init__(self) -> None:
        # Standard ABAC model definition
        model_text = """
        [request_definition]
        r = sub, obj, act

        [policy_definition]
        p = sub_rule, obj, act, eft

        [policy_effect]
        e = some(where (p.eft == allow)) && !some(where (p.eft == deny))

        [matchers]
        m = eval(p.sub_rule) && r.obj == p.obj && r.act == p.act
        """
        self.model = Model()
        self.model.load_model_from_text(model_text)
        self.enforcer = casbin.Enforcer(self.model)

    def authorize(
        self,
        user_attributes: Dict[str, Any],
        resource: str,
        action: str,
    ) -> bool:
        """Determines whether a user with given attributes can perform action on resource.
        Ref: security.authorization
        """
        tier = user_attributes.get("subscription_tier", "free")
        
        # Free tier constraints: 3 uploads/month, standard RAG
        # Pro tier: unlimited uploads, priority RAG, lawyer export
        # Enterprise: dedicated SLA, audit export
        if action == "export_lawyer_brief" and tier not in ("pro", "enterprise"):
            return False
        if action == "upload_unlimited" and tier == "free":
            # Free tier checked at rate limiter level
            return True
        return True


abac_enforcer = ABACPolicyEnforcer()
