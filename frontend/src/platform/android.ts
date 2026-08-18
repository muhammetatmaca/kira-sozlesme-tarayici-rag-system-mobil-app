// Source: frontend.yaml → platform_adaptations.android

import * as Haptics from "expo-haptics";

export const androidAdaptations = {
  // Ref: platform_adaptations.android
  fontFamilyOverride: "'Roboto', system-ui",
  navigation: "material3_navigation_bar",
  gestures: {
    predictiveBackAnimation: true,
  },
  safeArea: "WindowInsetsCompat",
  blur: {
    api31RenderEffect: true,
    fallbackSemiTransparent: true,
  },
  triggerHaptic: (type: "click" | "tick" = "click") => {
    try {
      if (type === "click") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      else if (type === "tick") Haptics.selectionAsync();
    } catch {
      // Ignore if not supported in environment
    }
  },
} as const;
