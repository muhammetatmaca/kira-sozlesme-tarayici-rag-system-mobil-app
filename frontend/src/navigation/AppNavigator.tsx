// Source: frontend.yaml → navigation.AppNavigator (Tab Navigation + First-Launch Onboarding Guard + Dark Mode)

import React, { useEffect, useState } from "react";
import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { ArrowLeft, BookOpen, FileText, Lightbulb } from "lucide-react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Button } from "../components/Button";
import { SelectedFile, UploadDropzone } from "../components/UploadDropzone";
import { useTheme } from "../context/ThemeContext";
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
  const { isDark, themeColors } = useTheme();
  const [currentScreen, setCurrentScreen] = useState<RootScreen>("Onboarding");
  const [activeTab, setActiveTab] = useState<MainTab>("scanner");
  const [selectedFile, setSelectedFile] = useState<SelectedFile | undefined>(undefined);
  const [currentAnalysis, setCurrentAnalysis] = useState<ContractAnalysisData | undefined>(undefined);

  // First launch check: If already seen onboarding, proceed to Home
  useEffect(() => {
    async function checkFirstLaunch() {
      try {
        const hasSeenOnboarding = await AsyncStorage.getItem("hasSeenOnboarding");
        const hasAcceptedDisclaimer = await AsyncStorage.getItem("hasAcceptedDisclaimer");

        if (hasSeenOnboarding === "true" && hasAcceptedDisclaimer === "true") {
          setCurrentScreen("Home");
        } else if (hasSeenOnboarding === "true" && hasAcceptedDisclaimer !== "true") {
          setCurrentScreen("Disclaimer");
        } else {
          setCurrentScreen("Onboarding");
        }
      } catch {
        setCurrentScreen("Home");
      }
    }
    checkFirstLaunch();
  }, []);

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
    return (
      <OnboardingScreen
        onFinish={async () => {
          const accepted = await AsyncStorage.getItem("hasAcceptedDisclaimer");
          if (accepted === "true") {
            navigateToHome();
          } else {
            navigateToDisclaimer();
          }
        }}
      />
    );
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
      <SafeAreaView style={[styles.uploadModalContainer, { backgroundColor: themeColors.surface.l0_base }]}>
        <View style={styles.uploadHeader}>
          <Button
            variant="ghost"
            size="sm"
            icon={<ArrowLeft size={20} color={themeColors.text.primary} />}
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
    <SafeAreaView style={[styles.mainContainer, { backgroundColor: themeColors.surface.l0_base }]}>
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
      <View style={[styles.bottomTabBar, { backgroundColor: themeColors.surface.l3_overlay, borderTopColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)" }]}>
        <TouchableOpacity
          style={styles.tabButton}
          activeOpacity={0.8}
          onPress={() => setActiveTab("scanner")}
        >
          <FileText
            size={22}
            color={activeTab === "scanner" ? themeColors.brand.primary : themeColors.text.tertiary}
          />
          <Text
            style={[
              styles.tabLabel,
              { color: themeColors.text.tertiary },
              activeTab === "scanner" && { color: themeColors.brand.primary, fontWeight: "700" },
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
            color={activeTab === "legislation" ? themeColors.brand.primary : themeColors.text.tertiary}
          />
          <Text
            style={[
              styles.tabLabel,
              { color: themeColors.text.tertiary },
              activeTab === "legislation" && { color: themeColors.brand.primary, fontWeight: "700" },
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
            color={activeTab === "didYouKnow" ? themeColors.brand.accent_warm : themeColors.text.tertiary}
          />
          <Text
            style={[
              styles.tabLabel,
              { color: themeColors.text.tertiary },
              activeTab === "didYouKnow" && { color: themeColors.brand.accent_warm, fontWeight: "700" },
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
  },
  screenContent: {
    flex: 1,
  },
  uploadModalContainer: {
    flex: 1,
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
    borderTopWidth: 1,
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
  },
});
