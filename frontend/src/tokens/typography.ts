// Source: frontend.yaml → tokens.typography

export const typography = {
  // Major Third Scale (1.25 ratio) - Harmonious legal reading rhythm
  // Ref: tokens.typography.font_family
  fontFamily: {
    sans: "'Inter', 'SF Pro Display', system-ui, sans-serif",
    mono: "'JetBrains Mono', 'SF Mono', 'Consolas', monospace",
    serif: "'Merriweather', 'Georgia', serif",
  },

  // Ref: tokens.typography.scale (All sizes in rem / px equivalents based on 16px root)
  scale: {
    display: {
      sizeRem: 2.441,
      sizePx: 39.056,
      weight: "700" as const,
      lineHeight: 1.1,
      letterSpacing: -0.02,
      tracking: "tight",
    },
    h1: {
      sizeRem: 1.953,
      sizePx: 31.248,
      weight: "700" as const,
      lineHeight: 1.2,
      letterSpacing: -0.015,
    },
    h2: {
      sizeRem: 1.563,
      sizePx: 25.008,
      weight: "600" as const,
      lineHeight: 1.3,
      letterSpacing: -0.01,
    },
    h3: {
      sizeRem: 1.25,
      sizePx: 20.0,
      weight: "600" as const,
      lineHeight: 1.4,
      letterSpacing: 0,
    },
    body_l: {
      sizeRem: 1.125,
      sizePx: 18.0,
      weight: "400" as const,
      lineHeight: 1.6,
      letterSpacing: 0,
    },
    body_m: {
      sizeRem: 1.0,
      sizePx: 16.0,
      weight: "400" as const,
      lineHeight: 1.6,
      letterSpacing: 0,
    },
    body_s: {
      sizeRem: 0.875,
      sizePx: 14.0,
      weight: "400" as const,
      lineHeight: 1.5,
      letterSpacing: 0.01,
    },
    caption: {
      sizeRem: 0.75,
      sizePx: 12.0,
      weight: "500" as const,
      lineHeight: 1.4,
      letterSpacing: 0.02,
    },
    overline: {
      sizeRem: 0.6875,
      sizePx: 11.0,
      weight: "600" as const,
      lineHeight: 1.3,
      letterSpacing: 0.08,
      uppercase: true,
    },
    legal_quote: {
      sizeRem: 1.0625,
      sizePx: 17.0,
      weight: "400" as const,
      lineHeight: 1.65,
      fontStyle: "italic" as const,
      fontFamily: "'Merriweather', 'Georgia', serif",
    },
    code_block: {
      sizeRem: 0.8125,
      sizePx: 13.0,
      weight: "400" as const,
      lineHeight: 1.7,
      fontFamily: "'JetBrains Mono', 'SF Mono', 'Consolas', monospace",
    },
  },

  // Font feature settings
  // Ref: tokens.typography.features
  features: {
    default: "'cv02', 'cv03', 'ss01'",
    numeric: "'tnum', 'lnum'",
    legal: "'liga', 'calt'",
  },
} as const;
