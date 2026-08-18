// Source: frontend.yaml → screens, motion.choreography.page_enter

import React, { useState } from "react";
import { SafeAreaView, StyleSheet, View } from "react-native";
import { ArrowLeft } from "lucide-react-native";
import { Button } from "../components/Button";
import { SelectedFile, UploadDropzone } from "../components/UploadDropzone";
import { AnalysisResultScreen } from "../screens/AnalysisResultScreen";
import { HomeScreen } from "../screens/HomeScreen";
import { UploadProcessingScreen } from "../screens/UploadProcessingScreen";
import {
  ContractAnalysisData,
} from "../services/contractAnalysisService";
import { colors } from "../tokens/colors";
import { spacing } from "../tokens/spacing";

export type RootScreen = "Home" | "UploadModal" | "Processing" | "AnalysisResult";

export const AppNavigator: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<RootScreen>("Home");
  const [selectedFile, setSelectedFile] = useState<SelectedFile | undefined>(undefined);
  const [currentAnalysis, setCurrentAnalysis] = useState<ContractAnalysisData | undefined>(undefined);

  const navigateToUpload = () => {
    setCurrentScreen("UploadModal");
  };

  const handleFilePicked = (file: SelectedFile) => {
    setSelectedFile(file);
    setCurrentScreen("Processing");
  };

  const handleProcessingComplete = (data: ContractAnalysisData) => {
    setCurrentAnalysis(data);
    setCurrentScreen("AnalysisResult");
  };

  const navigateToHome = () => {
    setCurrentScreen("Home");
  };

  if (currentScreen === "Processing") {
    return (
      <UploadProcessingScreen
        selectedFile={selectedFile}
        onProcessingComplete={handleProcessingComplete}
      />
    );
  }

  if (currentScreen === "AnalysisResult") {
    return (
      <AnalysisResultScreen
        analysisData={currentAnalysis}
        onNavigateBack={navigateToHome}
      />
    );
  }

  if (currentScreen === "UploadModal") {
    return (
      <SafeAreaView style={styles.uploadModalContainer}>
        <View style={styles.uploadHeader}>
          <Button
            variant="ghost"
            size="sm"
            icon={<ArrowLeft size={20} color={colors.text.primary.light} />}
            iconOnly
            ariaLabel="Geri"
            onPress={navigateToHome}
          />
        </View>
        <View style={styles.dropzoneWrapper}>
          <UploadDropzone
            state="idle"
            onFilePicked={handleFilePicked}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <HomeScreen
      onNavigateToUpload={navigateToUpload}
      onNavigateToAnalysis={() => {
        setCurrentAnalysis(undefined);
        setCurrentScreen("AnalysisResult");
      }}
    />
  );
};

const styles = StyleSheet.create({
  uploadModalContainer: {
    flex: 1,
    backgroundColor: colors.surface.l0_base.light,
  },
  uploadHeader: {
    paddingHorizontal: spacing.scale.lg,
    paddingVertical: spacing.scale.sm,
  },
  dropzoneWrapper: {
    flex: 1,
    justifyContent: "center",
    padding: spacing.scale.lg,
  },
});
