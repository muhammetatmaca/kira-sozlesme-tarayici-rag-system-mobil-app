// Source: frontend.yaml → tokens.spacing

export const spacing = {
  // Perfect Fourth Scale (1.333 ratio) - 4pt base unit
  // Ref: tokens.spacing
  unit: 4,
  scale: {
    xxs: 4,   // 1x  - Inline icon gaps
    xs: 8,    // 2x  - Tight internal padding
    sm: 12,   // 3x  - Compact elements
    md: 16,   // 4x  - Standard internal padding
    lg: 24,   // 6x  - Section gaps, card padding
    xl: 32,   // 8x  - Major section separation
    xxl: 48,  // 12x - Screen top/bottom safe area
    xxxl: 64, // 16x - Hero sections, major dividers
    xxxxl: 96,// 24x - Page bottom breathing room
  },
} as const;
