// Source: frontend.yaml → components.ToastNotification

import React, { useEffect, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  AlertCircle,
  CheckCircle2,
  Info,
} from "lucide-react-native";
import { colors } from "../tokens/colors";
import { radius } from "../tokens/radius";
import { spacing } from "../tokens/spacing";
import { typography } from "../tokens/typography";

export type ToastVariant = "success" | "error" | "info";

export interface ToastNotificationProps {
  visible: boolean;
  message: string;
  variant?: ToastVariant;
  actionLabel?: string;
  onAction?: () => void;
  onDismiss: () => void;
  autoDismissMs?: number; // default 3000
}

export const ToastNotification: React.FC<ToastNotificationProps> = ({
  visible,
  message,
  variant = "info",
  actionLabel,
  onAction,
  onDismiss,
  autoDismissMs = 3000,
}) => {
  const [progressWidth, setProgressWidth] = useState<number>(100);

  useEffect(() => {
    if (!visible) {
      setProgressWidth(100);
      return;
    }

    const intervalTime = 50;
    const step = (intervalTime / autoDismissMs) * 100;

    const timer = setInterval(() => {
      setProgressWidth((prev) => {
        if (prev <= 0) {
          clearInterval(timer);
          onDismiss();
          return 0;
        }
        return prev - step;
      });
    }, intervalTime);

    return () => clearInterval(timer);
  }, [visible, autoDismissMs, onDismiss]);

  if (!visible) return null;

  const config = {
    success: {
      color: colors.risk.safe.base.light,
      Icon: CheckCircle2,
    },
    error: {
      color: colors.risk.critical.base.light,
      Icon: AlertCircle,
    },
    info: {
      color: colors.brand.primary.light,
      Icon: Info,
    },
  }[variant];

  return (
    <View style={styles.container}>
      <config.Icon size={20} color={config.color} />
      <Text style={styles.messageText}>{message}</Text>
      {actionLabel && (
        <Pressable onPress={onAction}>
          <Text style={[styles.actionText, { color: config.color }]}>
            {actionLabel}
          </Text>
        </Pressable>
      )}
      {/* Progress Bar */}
      <View
        style={[
          styles.progressBar,
          {
            backgroundColor: config.color,
            width: `${progressWidth}%`,
          },
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: spacing.scale.xxl,
    alignSelf: "center",
    minWidth: 280,
    maxWidth: "90%",
    backgroundColor: colors.surface.l2_elevated.light,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.06)",
    borderRadius: radius.md,
    paddingVertical: spacing.scale.md,
    paddingHorizontal: spacing.scale.lg,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.scale.sm,
    zIndex: 1000,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
    overflow: "hidden",
  },
  messageText: {
    flex: 1,
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.body_s.sizePx,
    fontWeight: "500",
    color: colors.text.primary.light,
  },
  actionText: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.body_s.sizePx,
    fontWeight: "600",
    marginLeft: spacing.scale.xs,
  },
  progressBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    height: 3,
    opacity: 0.3,
  },
});
