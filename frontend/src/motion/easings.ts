// Source: frontend.yaml → motion.easings

export const easings = {
  // Ref: motion.easings
  standard: "cubic-bezier(0.4, 0, 0.2, 1)",
  decelerate: "cubic-bezier(0, 0, 0.2, 1)", // Entering elements
  accelerate: "cubic-bezier(0.4, 0, 1, 1)", // Exiting elements
  spring: "cubic-bezier(0.34, 1.56, 0.64, 1)", // Playful, bouncy interactions
  smooth: "cubic-bezier(0.45, 0, 0.55, 1)", // Symmetrical, calm transitions
} as const;
