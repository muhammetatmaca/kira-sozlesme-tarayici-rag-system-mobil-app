// Source: frontend.yaml → edge_cases.long_clause_text

import { colors } from "../tokens/colors";
import { spacing } from "../tokens/spacing";
import { typography } from "../tokens/typography";

export const longClauseTextConfig = {
  // Ref: edge_cases.long_clause_text
  collapsed: {
    maxLines: 2,
    gradientFade: `linear-gradient(to bottom, transparent, ${colors.surface.l1_card.light})`,
  },
  expanded: {
    maxHeight: "40vh",
    overflowY: "scroll" as const,
    customScrollbar: true,
  },
  readMoreTrigger: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.body_s.sizePx,
    color: colors.brand.primary.light,
    fontWeight: "500" as const,
    cursor: "pointer",
    paddingTop: spacing.scale.xs,
    labelMore: "Devamını Oku...",
    labelLess: "Daha Az Göster",
  },
};
