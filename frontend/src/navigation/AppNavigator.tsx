// Source: frontend.yaml → navigation.AppNavigator (Tab Navigation: Tara, Mevzuat, Biliyor muydunuz?)

import React, { useState } from "react";
import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { ArrowLeft, BookOpen, FileText, Lightbulb } from "lucide-react-native";
import { Button } from "../components/Button";
import { SelectedFile, UploadDropzone } from "../components/UploadDropzone";
import { AnalysisResultScreen } from "../screens/AnalysisResultScreen";
import { DidYouKnowScreen } from "../screens/DidYouKnowScreen";
import { HomeScreen } from "../screens/HomeScreen";
import { LegalDisclaimerScreen } from "../screens/LegalDisclaimerScreen";
import { LegislationScreen } from "../screens/LegislationScreen";
import { OnboardingScreen } from "../screens/OnboardingScreen";
import { UploadProcessingScreen } from "../screens/UploadProcessingScreen";
import { ContractAnalysisData } from "../services/contractAnalysisService";
import { colors } from "../tokens/colors";
import { radius } from "../tokens/radius";
import { spacing } from "../tokens/spacing";
import { typography } from "../tokens/typography";

export type RootScreen = "Home" | "UploadModal" | "Processing" | "AnalysisResult" | "Onboarding" | "Disclaimer";
export type MainTab = "scanner" | "legislation" | "didYouKnow";

export const AppNavigator: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<RootScreen>("Home");
  const [activeTab, setActiveTab] = useState<MainTab>("scanner");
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
    setActiveTab("scanner");
  };

  const navigateToOnboarding = () => {
    setCurrentScreen("Onboarding");
  };

  const navigateToDisclaimer = () => {
    setCurrentScreen("Disclaimer");
  };

  if (currentScreen === "Onboarding") {
    return <OnboardingScreen onFinish={navigateToDisclaimer} />;
  }

  if (currentScreen === "Disclaimer") {
    return <LegalDisclaimerScreen onAccept={navigateToHome} />;
  }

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
    <SafeAreaView style={styles.mainContainer}>
      <View style={styles.screenContent}>
        {activeTab === "scanner" && (
          <HomeScreen
            onNavigateToUpload={navigateToUpload}
            onNavigateToAnalysis={() => {
              setCurrentAnalysis(undefined);
              setCurrentScreen("AnalysisResult");
            }}
            onNavigateToOnboarding={navigateToOnboarding}
          />
        )}
        {activeTab === "legislation" && <LegislationScreen />}
        {activeTab === "didYouKnow" && <DidYouKnowScreen />}
      </View>

      {/* Bottom Navigation Bar */}
      <View style={styles.bottomTabBar}>
        <TouchableOpacity
          style={styles.tabButton}
          activeOpacity={0.8}
          onPress={() => setActiveTab("scanner")}
        >
          <FileText
            size={22}
            color={activeTab === "scanner" ? colors.brand.primary.light : colors.text.tertiary.light}
          />
          <Text
            style={[
              styles.tabLabel,
              activeTab === "scanner" && styles.tabLabelActive,
            ]}
          >
            Sözleşme Tara
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tabButton}
          activeOpacity={0.8}
          onPress={() => setActiveTab("legislation")}
        >
          <BookOpen
            size={22}
            color={activeTab === "legislation" ? colors.brand.primary.light : colors.text.tertiary.light}
          />
          <Text
            style={[
              styles.tabLabel,
              activeTab === "legislation" && styles.tabLabelActive,
            ]}
          >
            Mevzuat
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tabButton}
          activeOpacity={0.8}
          onPress={() => setActiveTab("didYouKnow")}
        >
          <Lightbulb
            size={22}
            color={activeTab === "didYouKnow" ? colors.brand.accent_warm.light : colors.text.tertiary.light}
          />
          <Text
            style={[
              styles.tabLabel,
              activeTab === "didYouKnow" && styles.tabLabelActiveWarm,
            ]}
          >
            Biliyor muydunuz?
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: colors.surface.l0_base.light,
  },
  screenContent: {
    flex: 1,
  },
  uploadModalContainer: {
    flex: 1,
    backgroundColor: colors.surface.l0_base.light,
  },
  uploadHeader: {
    paddingHorizontal: spacing.scale.lg,
    paddingVertical: spacing.scale.md,
  },
  dropzoneWrapper: {
    flex: 1,
    padding: spacing.scale.lg,
    justifyContent: "center",
  },
  bottomTabBar: {
    flexDirection: "row",
    backgroundColor: colors.surface.l3_overlay.light,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.06)",
    paddingVertical: 10,
    paddingHorizontal: spacing.scale.md,
    justifyContent: "space-around",
    alignItems: "center",
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  tabButton: {
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
    gap: 4,
  },
  tabLabel: {
    fontFamily: typography.fontFamily.sans,
    fontSize: 11,
    fontWeight: "500",
    color: colors.text.tertiary.light,
  },
  tabLabelActive: {
    color: colors.brand.primary.light,
    fontWeight: "700",
  },
  tabLabelActiveWarm: {
    color: colors.brand.accent_warm.light,
    fontWeight: "700",
  },
});
