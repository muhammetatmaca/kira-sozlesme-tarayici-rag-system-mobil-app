// Source: frontend.yaml → edge_cases.ocr_failure

import { colors } from "../tokens/colors";
import { spacing } from "../tokens/spacing";
import { typography } from "../tokens/typography";

export const ocrFailureStyles = {
  // Ref: edge_cases.ocr_failure
  inlineFeedback: {
    state: "error" as const,
    icon: {
      name: "circle-x",
      color: colors.risk.critical.base.light,
      size: 40,
    },
    title: "Belge Okunamadı",
    message: "Görsel veya PDF içeriği net okunamadı. Lütfen daha yüksek çözünürlüklü bir belge yükleyin.",
  },
  retryButton: {
    variant: "secondary" as const,
    size: "sm" as const,
    marginTop: spacing.scale.md,
    label: "Tekrar Dene",
  },
  alternativeOptions: {
    marginTop: spacing.scale.lg,
    divider: {
      text: "veya",
      fontFamily: typography.fontFamily.sans,
      fontSize: typography.scale.caption.sizePx,
      color: colors.text.tertiary.light,
      marginVertical: spacing.scale.md,
    },
    manualInput: {
      variant: "ghost" as const,
      size: "sm" as const,
      icon: "keyboard",
      label: "Manuel Giriş",
    },
  },
};
