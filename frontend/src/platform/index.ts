// Source: frontend.yaml → platform_adaptations

import { Platform } from "react-native";
import { androidAdaptations } from "./android";
import { iosAdaptations } from "./ios";

export * from "./ios";
export * from "./android";

export const getPlatformAdaptations = () => {
  return Platform.OS === "ios" ? iosAdaptations : androidAdaptations;
};
