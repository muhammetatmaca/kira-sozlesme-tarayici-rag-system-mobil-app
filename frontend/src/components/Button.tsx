// Source: frontend.yaml → components.Button

import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from "react-native";
import { borders } from "../tokens/borders";
import { colors } from "../tokens/colors";
import { radius } from "../tokens/radius";
import { shadows } from "../tokens/shadows";
import { spacing } from "../tokens/spacing";
import { typography } from "../tokens/typography";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  label?: string;
  icon?: React.ReactNode;
  iconPosition?: "left" | "right";
  iconOnly?: boolean;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  onPress?: () => void;
  ariaLabel?: string;
  style?: StyleProp<ViewStyle>;
}

export const Button: React.FC<ButtonProps> = ({
  variant = "primary",
  size = "md",
  label,
  icon,
  iconPosition = "left",
  iconOnly = false,
  disabled = false,
  loading = false,
  fullWidth = false,
  onPress,
  ariaLabel,
  style,
}) => {
  // Size dimensions from YAML: sm (36), md (48), lg (56)
  const sizeStyles = {
    sm: {
      height: 36,
      paddingHorizontal: iconOnly ? 0 : 16,
      minWidth: iconOnly ? 36 : undefined,
      fontSize: typography.scale.body_s.sizePx,
      lineHeight: typography.scale.body_s.sizePx * typography.scale.body_s.lineHeight,
    },
    md: {
      height: 48,
      paddingHorizontal: iconOnly ? 0 : 24,
      minWidth: iconOnly ? 48 : 48,
      fontSize: typography.scale.body_m.sizePx,
      lineHeight: typography.scale.body_m.sizePx * typography.scale.body_m.lineHeight,
    },
    lg: {
      height: 56,
      paddingHorizontal: iconOnly ? 0 : 32,
      minWidth: iconOnly ? 56 : undefined,
      fontSize: typography.scale.h3.sizePx,
      lineHeight: typography.scale.h3.sizePx * typography.scale.h3.lineHeight,
    },
  }[size];

  // Variant styling from YAML
  const getVariantStyles = (pressed: boolean): { container: ViewStyle; text: TextStyle } => {
    switch (variant) {
      case "primary":
        return {
          container: {
            backgroundColor: colors.brand.primary.light,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: pressed ? 1 : 2 },
            shadowOpacity: pressed ? 0.04 : 0.08,
            shadowRadius: pressed ? 2 : 4,
            elevation: pressed ? 1 : 3,
            transform: [{ translateY: pressed ? 0 : -1 }],
          },
          text: {
            color: colors.text.inverse.light,
          },
        };
      case "secondary":
        return {
          container: {
            backgroundColor: pressed ? colors.surface.inset.light : "transparent",
            borderWidth: 1,
            borderColor: "rgba(0,0,0,0.10)",
          },
          text: {
            color: colors.brand.primary.light,
          },
        };
      case "ghost":
        return {
          container: {
            backgroundColor: pressed ? colors.surface.inset.light : "transparent",
          },
          text: {
            color: pressed ? colors.text.primary.light : colors.text.secondary.light,
          },
        };
      case "danger":
        return {
          container: {
            backgroundColor: colors.risk.critical.base.light,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08,
            shadowRadius: 4,
            elevation: 3,
          },
          text: {
            color: colors.text.inverse.light,
          },
        };
    }
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={ariaLabel || label}
      accessibilityState={{ disabled: disabled || loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        {
          height: sizeStyles.height,
          paddingHorizontal: sizeStyles.paddingHorizontal,
          minWidth: sizeStyles.minWidth,
          width: fullWidth ? "100%" : undefined,
          opacity: disabled ? 0.4 : 1,
        },
        getVariantStyles(pressed).container,
        style,
      ]}
    >
      {({ pressed }) => {
        const variantStyle = getVariantStyles(pressed);
        if (loading) {
          return (
            <ActivityIndicator
              size="small"
              color={variantStyle.text.color}
            />
          );
        }

        return (
          <View style={styles.contentRow}>
            {icon && iconPosition === "left" && <View style={!iconOnly ? styles.iconLeft : undefined}>{icon}</View>}
            {!iconOnly && label && (
              <Text
                style={[
                  styles.textBase,
                  {
                    fontSize: sizeStyles.fontSize,
                    color: variantStyle.text.color,
                  },
                ]}
              >
                {label}
              </Text>
            )}
            {icon && iconPosition === "right" && <View style={styles.iconRight}>{icon}</View>}
          </View>
        );
      }}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.full,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48, // min_touch_target: 48x48
  },
  contentRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.scale.xs,
  },
  textBase: {
    fontFamily: typography.fontFamily.sans,
    fontWeight: "600",
    textAlign: "center",
  },
  iconLeft: {
    marginRight: spacing.scale.xxs,
  },
  iconRight: {
    marginLeft: spacing.scale.xxs,
  },
});
