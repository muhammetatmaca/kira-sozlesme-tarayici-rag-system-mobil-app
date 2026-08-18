// Source: frontend.yaml → motion.reduced_motion_override

import { durations } from "./durations";

export const reducedMotionOverride = {
  // Ref: motion.reduced_motion_override
  disable: ["stagger", "spring", "translateY", "scale", "rotate"] as const,
  replaceWith: {
    animation: "opacity 0→1",
    duration: durations.instant,
  },
  keep: ["color_transition", "opacity_fade"] as const,
} as const;

export const shouldAnimateProperty = (propertyName: string, prefersReducedMotion: boolean): boolean => {
  if (!prefersReducedMotion) return true;
  return !reducedMotionOverride.disable.includes(propertyName as any);
};
