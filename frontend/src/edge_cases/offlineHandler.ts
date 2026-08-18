// Source: frontend.yaml → edge_cases.network_offline

import { colors } from "../tokens/colors";
import { radius } from "../tokens/radius";
import { spacing } from "../tokens/spacing";
import { typography } from "../tokens/typography";

export const networkOfflineStyles = {
  // Ref: edge_cases.network_offline.banner
  banner: {
    position: "absolute" as const,
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.risk.warning.subtle.light,
    borderBottomWidth: 1,
    borderBottomColor: colors.risk.warning.border.light,
    paddingVertical: spacing.scale.sm,
    paddingHorizontal: spacing.scale.lg,
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: spacing.scale.xs,
    zIndex: 1000,
  },
  bannerIcon: {
    name: "wifi-off",
    size: 16,
    color: colors.risk.warning.base.light,
  },
  bannerText: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.caption.sizePx,
    color: colors.risk.warning.base.light,
    fontWeight: "500" as const,
  },
  // Ref: edge_cases.network_offline.cached_content_indicator
  cachedIndicator: {
    position: "absolute" as const,
    top: spacing.scale.sm,
    right: spacing.scale.sm,
    backgroundColor: colors.surface.inset.light,
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: radius.sm,
  },
  cachedIndicatorText: {
    fontFamily: typography.fontFamily.sans,
    fontSize: 9,
    color: colors.text.tertiary.light,
    textTransform: "uppercase" as const,
    fontWeight: "600" as const,
    letterSpacing: 0.08,
  },
};
