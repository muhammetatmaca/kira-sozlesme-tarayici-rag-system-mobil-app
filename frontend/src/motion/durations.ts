// Source: frontend.yaml → motion.durations

export const durations = {
  // All durations in milliseconds
  // Ref: motion.durations
  instant: 100,  // Micro-feedback (hover, press)
  fast: 200,     // State changes (toggle, chip select)
  normal: 300,   // Expand/collapse, toast
  slow: 400,     // Page transitions, bottom sheet
  deliberate: 600,// Score animation, stepper progression
} as const;
