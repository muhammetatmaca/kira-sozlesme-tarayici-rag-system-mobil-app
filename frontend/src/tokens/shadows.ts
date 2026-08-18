// Source: frontend.yaml → tokens.shadow

export const shadows = {
  // Multi-layer shadows for realistic depth
  // Ref: tokens.shadow
  xs: "0 1px 2px oklch(0 0 0 / 0.04)",
  sm: "0 1px 3px oklch(0 0 0 / 0.06), 0 1px 2px oklch(0 0 0 / 0.04)",
  md: "0 4px 6px oklch(0 0 0 / 0.05), 0 2px 4px oklch(0 0 0 / 0.03)",
  lg: "0 10px 15px oklch(0 0 0 / 0.06), 0 4px 6px oklch(0 0 0 / 0.04)",
  xl: "0 20px 25px oklch(0 0 0 / 0.08), 0 8px 10px oklch(0 0 0 / 0.04)",
  inner: "inset 0 2px 4px oklch(0 0 0 / 0.04)",
  glow_brand: "0 0 20px oklch(0.50 0.18 250 / 0.15)",
  glow_critical: "0 0 20px oklch(0.55 0.22 25 / 0.15)",
} as const;
