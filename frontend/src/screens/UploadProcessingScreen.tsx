// Source: frontend.yaml → screens.UploadProcessingScreen

import React, { useEffect, useState } from "react";
import {
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as FileSystem from "expo-file-system";
import {
  BookOpen,
  Check,
  FileCheck,
  FileSearch,
  FileText,
  ScanText,
  Sparkles,
} from "lucide-react-native";
import {
  ContractAnalysisData,
  ContractAnalysisService,
} from "../services/contractAnalysisService";
import { DocxExtractor } from "../services/docxExtractor";
import { DocumentBinaryParser } from "../services/documentBinaryParser";
import { ClientOCRService } from "../services/ocrService";
import { colors } from "../tokens/colors";
import { radius } from "../tokens/radius";
import { spacing } from "../tokens/spacing";
import { typography } from "../tokens/typography";

export interface UploadProcessingScreenProps {
  selectedFile?: {
    name: string;
    uri: string;
    size?: number;
  };
  onProcessingComplete: (analysisData: ContractAnalysisData) => void;
}

const DID_YOU_KNOW_TIPS = [
  "Türk Borçlar Kanunu Madde 344'e göre konut kiralarında artış oranı TÜFE 12 aylık ortalamasını yasal olarak aşamaz.",
  "Kira sözleşmesiyle aynı gün imzalanan tahliye taahhütnameleri Yargıtay kararlarına göre geçersiz sayılmaktadır.",
  "Depozito miktarı kanunen en fazla 3 aylık kira tutarında olabilir ve banka vadeli hesabında bloke edilmelidir.",
  "Kiraya verenin haklı bir tahliye sebebi (örneğin ihtiyaç veya esaslı tadilat) olmaksızın kiracıyı 10 yıllık uzama süresinden önce tahliye etmesi mümkün değildir.",
];

export const UploadProcessingScreen: React.FC<UploadProcessingScreenProps> = ({
  selectedFile = { name: "kira_sozlesmesi.pdf", uri: "", size: 1024 * 350 },
  onProcessingComplete,
}) => {
  const insets = useSafeAreaInsets();
  const [activeStep, setActiveStep] = useState<number>(1);
  const [tipIndex, setTipIndex] = useState<number>(0);

  useEffect(() => {
    let isMounted = true;

    async function runAnalysisProcess() {
      // Step 1: Document reading & OCR
      await new Promise((r) => setTimeout(r, 1200));
      if (!isMounted) return;
      setActiveStep(2);

      let extractedText: string | null = (selectedFile as any).rawText || null;
      if (!extractedText && selectedFile.uri) {
        const lowerName = (selectedFile.name || "").toLowerCase();

        // 1. DOCX: Read Base64 and Inflate ZIP XML
        if (lowerName.endsWith(".docx")) {
          try {
            const base64 = await FileSystem.readAsStringAsync(selectedFile.uri, {
              encoding: FileSystem.EncodingType.Base64,
            });
            extractedText = DocxExtractor.extractFromBase64(base64);
          } catch (e) {
            console.warn("DOCX base64 extraction error:", e);
          }
        }

        // 2. UTF-8 or PDF / TXT fallback
        if (!extractedText || extractedText.trim().length < 15) {
          try {
            const rawString = await FileSystem.readAsStringAsync(selectedFile.uri, {
              encoding: FileSystem.EncodingType.UTF8,
            });
            const ocrRes = ClientOCRService.extractTextContent(rawString, selectedFile.name);
            extractedText = ocrRes.text;
          } catch {
            // 3. Binary Base64 stream decode fallback
            try {
              const base64 = await FileSystem.readAsStringAsync(selectedFile.uri, {
                encoding: FileSystem.EncodingType.Base64,
              });
              const rawBinary = DocumentBinaryParser.decodeBase64ToBinaryString(base64);
              const ocrRes = ClientOCRService.extractTextContent(rawBinary, selectedFile.name);
              extractedText = ocrRes.text;
            } catch {
              extractedText = null;
            }
          }
        }
      }

      // Step 2: Clause Segmentation
      await new Promise((r) => setTimeout(r, 1500));
      if (!isMounted) return;
      setActiveStep(3);

      // Step 3: TBK & Precedent rulings matching (RAG)
      await new Promise((r) => setTimeout(r, 1500));
      if (!isMounted) return;
      setActiveStep(4);

      // Step 4: On-Device RAG Retrieval, TBK Scoring & Final Report
      const resultData = await ContractAnalysisService.analyzeDocumentAsync(
        selectedFile.name,
        selectedFile.size || 250000,
        extractedText
      );

      await new Promise((r) => setTimeout(r, 1000));
      if (!isMounted) return;
      onProcessingComplete(resultData);
    }

    runAnalysisProcess();

    return () => {
      isMounted = false;
    };
  }, [selectedFile, onProcessingComplete]);

  // Tip rotation every 6000ms
  useEffect(() => {
    const tipInterval = setInterval(() => {
      setTipIndex((prev) => (prev + 1) % DID_YOU_KNOW_TIPS.length);
    }, 6000);

    return () => clearInterval(tipInterval);
  }, []);

  const steps = [
    {
      id: 1,
      Icon: ScanText,
      label: "Belge OCR ile Okunuyor",
      sublabel: "Metin ve sayfalar taranıyor",
    },
    {
      id: 2,
      Icon: FileSearch,
      label: "Hukuki Maddeler Ayrıştırılıyor",
      sublabel: "Sözleşme paragrafları segmentlere ayrılıyor",
    },
    {
      id: 3,
      Icon: BookOpen,
      label: "TBK & Emsal Kararlar Taranıyor",
      sublabel: "Yargıtay ve Tüketici Mahkemesi içtihatları eşleştiriliyor",
    },
    {
      id: 4,
      Icon: FileCheck,
      label: "Risk Puanı ve Rapor Hazırlanıyor",
      sublabel: "Madde madde hukuki risk seviyeleri hesaplanıyor",
    },
  ];

  return (
    <View style={[styles.safeArea, { paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 16) }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Active Document Badge */}
        <View style={styles.documentBadge}>
          <FileText size={16} color={colors.brand.primary.light} />
          <Text style={styles.documentName} numberOfLines={1}>
            {selectedFile.name}
          </Text>
        </View>

        <Text style={styles.headerTitle}>Sözleşmeniz İnceleniyor</Text>
        <Text style={styles.headerSubtitle}>
          Yapay zeka asistanımız sözleşmenizi Türk Borçlar Kanunu standartlarında denetliyor.
        </Text>

        {/* Stepper Vertical Flow */}
        <View style={styles.stepperContainer}>
          {steps.map((step, index) => {
            const isCompleted = activeStep > step.id;
            const isActive = activeStep === step.id;
            const isPending = activeStep < step.id;

            return (
              <View key={step.id} style={styles.stepRow}>
                {/* Connector line between steps */}
                {index < steps.length - 1 && (
                  <View
                    style={[
                      styles.connectorLine,
                      {
                        backgroundColor: isCompleted
                          ? colors.risk.safe.base.light
                          : "rgba(0,0,0,0.06)",
                      },
                    ]}
                  />
                )}

                {/* Step Icon Container */}
                <View
                  style={[
                    styles.stepIconBox,
                    isCompleted && styles.stepIconCompleted,
                    isActive && styles.stepIconActive,
                    isPending && styles.stepIconPending,
                  ]}
                >
                  {isCompleted ? (
                    <Check size={18} color="#FFFFFF" />
                  ) : (
                    <step.Icon
                      size={18}
                      color={
                        isActive
                          ? "#FFFFFF"
                          : colors.text.tertiary.light
                      }
                    />
                  )}
                </View>

                {/* Step Text */}
                <View style={styles.stepTextWrapper}>
                  <Text
                    style={[
                      styles.stepLabel,
                      {
                        color: isActive
                          ? colors.text.primary.light
                          : isCompleted
                          ? colors.text.secondary.light
                          : colors.text.tertiary.light,
                        fontWeight: isActive ? "600" : "500",
                      },
                    ]}
                  >
                    {step.label}
                  </Text>
                  <Text style={styles.stepSublabel}>{step.sublabel}</Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* Did You Know Card */}
        <View style={styles.didYouKnowCard}>
          <View style={styles.didYouKnowHeader}>
            <Sparkles size={16} color={colors.brand.accent_warm.light} />
            <Text style={styles.didYouKnowTitle}>BİLİYOR MUYDUNUZ?</Text>
          </View>
          <Text style={styles.didYouKnowContent}>
            {DID_YOU_KNOW_TIPS[tipIndex]}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.surface.l0_base.light,
    paddingTop: 0,
  },
  scrollContainer: {
    padding: spacing.scale.lg,
    paddingBottom: spacing.scale.xxl,
    maxWidth: 420,
    width: "100%",
    alignSelf: "center",
    justifyContent: "center",
  },
  documentBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
    gap: spacing.scale.xs,
    backgroundColor: colors.surface.l2_elevated.light,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.06)",
    borderRadius: radius.full,
    paddingVertical: spacing.scale.xs,
    paddingHorizontal: spacing.scale.md,
    marginBottom: spacing.scale.md,
  },
  documentName: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.caption.sizePx,
    color: colors.brand.primary.light,
    fontWeight: "600",
    maxWidth: 240,
  },
  headerTitle: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.h2.sizePx,
    fontWeight: "700",
    color: colors.text.primary.light,
    textAlign: "center",
    marginBottom: spacing.scale.xs,
  },
  headerSubtitle: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.body_s.sizePx,
    color: colors.text.secondary.light,
    textAlign: "center",
    marginBottom: spacing.scale.xxl,
    lineHeight: typography.scale.body_s.sizePx * 1.5,
  },
  stepperContainer: {
    marginBottom: spacing.scale.xxl,
  },
  stepRow: {
    flexDirection: "row",
    gap: spacing.scale.md,
    paddingBottom: spacing.scale.lg,
    position: "relative",
  },
  connectorLine: {
    position: "absolute",
    left: 19,
    top: 40,
    bottom: 0,
    width: 2,
  },
  stepIconBox: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  stepIconPending: {
    backgroundColor: colors.surface.inset.light,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.06)",
  },
  stepIconActive: {
    backgroundColor: colors.brand.primary.light,
    shadowColor: colors.brand.primary.light,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
    transform: [{ scale: 1.1 }],
  },
  stepIconCompleted: {
    backgroundColor: colors.risk.safe.base.light,
  },
  stepTextWrapper: {
    paddingTop: spacing.scale.xxs,
    flex: 1,
  },
  stepLabel: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.body_m.sizePx,
  },
  stepSublabel: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.caption.sizePx,
    color: colors.text.tertiary.light,
    marginTop: spacing.scale.xxs,
  },
  didYouKnowCard: {
    backgroundColor: colors.surface.l1_card.light,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.06)",
    borderRadius: radius.md,
    padding: spacing.scale.lg,
  },
  didYouKnowHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.scale.xs,
    marginBottom: spacing.scale.sm,
  },
  didYouKnowTitle: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.overline.sizePx,
    color: colors.brand.accent_warm.light,
    fontWeight: "700",
    letterSpacing: 0.08,
  },
  didYouKnowContent: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.body_s.sizePx,
    color: colors.text.secondary.light,
    lineHeight: typography.scale.body_s.sizePx * 1.6,
  },
});
