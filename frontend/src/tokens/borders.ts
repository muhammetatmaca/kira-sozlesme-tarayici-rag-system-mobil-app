// Source: frontend.yaml → tokens.border

export const borders = {
  // Ref: tokens.border
  subtle: "1px solid rgba(0, 0, 0, 0.06)",
  medium: "1px solid rgba(0, 0, 0, 0.10)",
  strong: "1px solid rgba(0, 0, 0, 0.15)",
  focus: "2px solid #0284C7",
  error: "1.5px solid #DC2626",
  
  // React Native native style values
  native: {
    subtle: { borderWidth: 1, borderColor: "rgba(0, 0, 0, 0.06)" },
    medium: { borderWidth: 1, borderColor: "rgba(0, 0, 0, 0.10)" },
    strong: { borderWidth: 1, borderColor: "rgba(0, 0, 0, 0.15)" },
    focus: { borderWidth: 2, borderColor: "#0284C7" },
    error: { borderWidth: 1.5, borderColor: "#DC2626" },
  },
} as const;
