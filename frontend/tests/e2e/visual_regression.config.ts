// Source: teknikaltyapi.yaml → testing.e2e_tests.visual_regression ("Percy / Chromatic for UI changes")

export const visualRegressionConfig = {
  // Ref: testing.e2e_tests.visual_regression
  provider: "percy",
  widths: [375, 768, 1280],
  minHeight: 1024,
  include: [
    "HomeScreen",
    "AnalysisResultScreen",
    "UploadProcessingScreen",
    "ContractClauseCard (expanded)",
    "ScoreRadial",
  ],
  snapshotOptions: {
    waitForTimeout: 500,
    enableJavaScript: true,
  },
};
