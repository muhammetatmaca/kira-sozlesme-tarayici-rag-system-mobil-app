// Source: frontend.yaml → platform_adaptations.ios

import * as Haptics from "expo-haptics";

export const iosAdaptations = {
  // Ref: platform_adaptations.ios
  fontFamilyOverride: "'SF Pro Display', 'SF Pro Text', system-ui",
  navigation: "native_tab_bar",
  gestures: {
    swipeBackEnabled: true,
    bottomSheetNativeDismiss: true,
  },
  safeArea: {
    respectNotch: true,
    respectHomeIndicator: true,
  },
  blur: {
    systemMaterial: "systemUltraThinMaterial",
    tint: "light" as const,
  },
  triggerHaptic: (style: "light" | "medium" | "heavy" = "light") => {
    try {
      if (style === "light") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      else if (style === "medium") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      else if (style === "heavy") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } catch {
      // Ignore if not supported in environment
    }
  },
} as const;
