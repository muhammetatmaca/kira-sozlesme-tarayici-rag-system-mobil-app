// Source: frontend.yaml → components.RiskBadge

import React from "react";
import { StyleSheet, Text, View } from "react-native";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  ShieldAlert,
} from "lucide-react-native";
import { colors } from "../tokens/colors";
import { radius } from "../tokens/radius";
import { spacing } from "../tokens/spacing";
import { typography } from "../tokens/typography";

export type RiskLevelVariant = "critical" | "warning" | "safe" | "info";
export type RiskLevel = RiskLevelVariant;

export interface RiskBadgeProps {
  variant: RiskLevelVariant;
  label?: string;
  size?: "sm" | "md";
}

export const RiskBadge: React.FC<RiskBadgeProps> = ({
  variant,
  label,
  size = "md",
}) => {
  // Label defaults matching legal terminology if not provided
  const displayLabel = label || {
    critical: "Yüksek Risk",
    warning: "Dikkat / Uyarı",
    safe: "Güvenli Madde",
    info: "Bilgilendirme",
  }[variant];

  // Variant properties matching tokens
  const config = {
    critical: {
      bg: colors.risk.critical.subtle.light,
      color: colors.risk.critical.base.light,
      border: colors.risk.critical.border.light,
      Icon: ShieldAlert,
      showPulseDot: true,
    },
    warning: {
      bg: colors.risk.warning.subtle.light,
      color: colors.risk.warning.base.light,
      border: colors.risk.warning.border.light,
      Icon: AlertTriangle,
      showPulseDot: false,
    },
    safe: {
      bg: colors.risk.safe.subtle.light,
      color: colors.risk.safe.base.light,
      border: colors.risk.safe.border.light,
      Icon: CheckCircle2,
      showPulseDot: false,
    },
    info: {
      bg: colors.surface.inset.light,
      color: colors.text.secondary.light,
      border: "rgba(0,0,0,0.06)",
      Icon: Info,
      showPulseDot: false,
    },
  }[variant];

  const iconSize = size === "sm" ? 12 : 14;

  return (
    <View
      accessibilityRole="summary"
      accessibilityLiveRegion="polite"
      accessibilityLabel={`${variant} risk: ${displayLabel}`}
      style={[
        styles.container,
        {
          backgroundColor: config.bg,
          borderColor: config.border,
          paddingVertical: size === "sm" ? 4 : 6,
          paddingHorizontal: size === "sm" ? 8 : 12,
        },
      ]}
    >
      {config.showPulseDot && (
        <View style={[styles.pulseDot, { backgroundColor: config.color }]} />
      )}
      <config.Icon size={iconSize} color={config.color} />
      <Text
        style={[
          styles.labelText,
          {
            color: config.color,
            fontSize: size === "sm" ? 10 : typography.scale.caption.sizePx,
          },
        ]}
      >
        {displayLabel}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: radius.sm,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
  },
  labelText: {
    fontFamily: typography.fontFamily.sans,
    fontWeight: "600",
    letterSpacing: 0.02,
  },
  pulseDot: {
    width: 6,
    height: 6,
    borderRadius: radius.full,
  },
});
