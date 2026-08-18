// Source: frontend.yaml → tokens.color

export type ColorMode = "light" | "dark";

export interface ColorScheme {
  light: string;
  dark: string;
}

export const colors = {
  // Semantic Risk Palette - Perceptually uniform (OKLCH color space with native hex equivalents)
  // Ref: tokens.color.risk
  risk: {
    critical: {
      // oklch(0.55 0.22 25) / oklch(0.65 0.20 25)
      base: { light: "#DC2626", dark: "#EF4444" },
      // oklch(0.95 0.03 25) / oklch(0.20 0.05 25)
      subtle: { light: "#FEF2F2", dark: "#450A0A" },
      // oklch(0.80 0.10 25) / oklch(0.35 0.10 25)
      border: { light: "#FECACA", dark: "#7F1D1D" },
      // oklch(0.45 0.22 25) / oklch(0.75 0.18 25)
      icon: { light: "#B91C1C", dark: "#F87171" },
    },
    warning: {
      // oklch(0.75 0.15 70) / oklch(0.80 0.14 70)
      base: { light: "#D97706", dark: "#F59E0B" },
      // oklch(0.96 0.03 70) / oklch(0.22 0.04 70)
      subtle: { light: "#FFFBEB", dark: "#451A03" },
      // oklch(0.85 0.08 70) / oklch(0.38 0.08 70)
      border: { light: "#FDE68A", dark: "#78350F" },
      // oklch(0.60 0.15 70) / oklch(0.85 0.12 70)
      icon: { light: "#B45309", dark: "#FBBF24" },
    },
    safe: {
      // oklch(0.60 0.18 145) / oklch(0.70 0.16 145)
      base: { light: "#16A34A", dark: "#22C55E" },
      // oklch(0.95 0.03 145) / oklch(0.20 0.04 145)
      subtle: { light: "#F0FDF4", dark: "#052E16" },
      // oklch(0.82 0.09 145) / oklch(0.35 0.09 145)
      border: { light: "#BBF7D0", dark: "#14532D" },
      // oklch(0.48 0.18 145) / oklch(0.78 0.14 145)
      icon: { light: "#15803D", dark: "#4ADE80" },
    },
  },

  // Premium Surface System - Layered depth perception
  // Ref: tokens.color.surface
  surface: {
    l0_base: { light: "#FAFAFA", dark: "#0A0A0A" },
    l1_card: { light: "#FFFFFF", dark: "#141414" },
    l2_elevated: { light: "#FFFFFF", dark: "#1E1E1E" },
    l3_overlay: { light: "rgba(255,255,255,0.92)", dark: "rgba(30,30,30,0.92)" },
    l4_modal: { light: "#FFFFFF", dark: "#262626" },
    inset: { light: "#F0F0F0", dark: "#0F0F0F" },
    disabled: { light: "#CBD5E1", dark: "#334155" },
  },

  // Brand & Accent - Trust-evoking blue with warmth
  // Ref: tokens.color.brand
  brand: {
    // oklch(0.50 0.18 250) / oklch(0.65 0.16 250)
    primary: { light: "#0284C7", dark: "#38BDF8" },
    // oklch(0.60 0.12 220) / oklch(0.70 0.10 220)
    secondary: { light: "#0EA5E9", dark: "#7DD3FC" },
    // oklch(0.70 0.15 50) / oklch(0.75 0.13 50)
    accent_warm: { light: "#EA580C", dark: "#FB923C" },
  },

  // Text Hierarchy - 4 levels
  // Ref: tokens.color.text
  text: {
    // oklch(0.15 0.01 250) / oklch(0.93 0.01 250)
    primary: { light: "#0F172A", dark: "#F8FAFC" },
    // oklch(0.45 0.02 250) / oklch(0.65 0.02 250)
    secondary: { light: "#475569", dark: "#94A3B8" },
    // oklch(0.60 0.02 250) / oklch(0.50 0.02 250)
    tertiary: { light: "#94A3B8", dark: "#64748B" },
    inverse: { light: "#FFFFFF", dark: "#0A0A0A" },
  },
} as const;

export const resolveColor = (scheme: ColorScheme, mode: ColorMode = "light"): string => {
  return scheme[mode];
};
