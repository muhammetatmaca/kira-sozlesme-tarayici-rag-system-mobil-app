// Source: frontend.yaml → screens.HomeScreen (100% Client-Side On-Device AI)

import React, { useEffect, useState } from "react";
import {
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  Crown,
  FileSearch,
  FileText,
  HelpCircle,
  Lightbulb,
  Moon,
  Scale,
  ShieldAlert,
  Sparkles,
  Sun,
  UploadCloud,
} from "lucide-react-native";
import { BottomSheet } from "../components/BottomSheet";
import { Button } from "../components/Button";
import { ContractClauseCard } from "../components/ContractClauseCard";
import { ScoreRadial } from "../components/ScoreRadial";
import { useTheme } from "../context/ThemeContext";
import { ContractAnalysisData } from "../services/contractAnalysisService";
import { LocalContractStorage } from "../services/contractStorage";
import { colors } from "../tokens/colors";
import { radius } from "../tokens/radius";
import { spacing } from "../tokens/spacing";
import { typography } from "../tokens/typography";

export interface HomeScreenProps {
  onNavigateToUpload: () => void;
  onNavigateToAnalysis: (id: string) => void;
  onNavigateToOnboarding?: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onNavigateToUpload,
  onNavigateToAnalysis,
  onNavigateToOnboarding,
}) => {
  const { isDark, themeColors, toggleTheme } = useTheme();
  const [paywallVisible, setPaywallVisible] = useState(false);
  const [latestAnalysis, setLatestAnalysis] = useState<ContractAnalysisData | null>(null);

  useEffect(() => {
    async function loadStored() {
      const all = await LocalContractStorage.getAllAnalyses();
      if (all && all.length > 0) {
        setLatestAnalysis(all[0]);
      }
    }
    loadStored();
  }, []);

  const contractScore = latestAnalysis ? latestAnalysis.overallScore : 72;
  const contractName = latestAnalysis ? latestAnalysis.filename : "Kadıköy Daire Kira Sözleşmesi";
  const clauses = latestAnalysis ? latestAnalysis.clauses : [];

  const themeMode = isDark ? "dark" : "light";

  return (
    <SafeAreaView style={[styles.safeArea, isDark && { backgroundColor: colors.surface.l0_base.dark }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        bounces={true}
        contentContainerStyle={styles.scrollContainer}
      >
        {/* 1. Header Section */}
        <View style={styles.header}>
          <View style={styles.logoRow}>
            <Scale size={24} color={colors.brand.primary[themeMode]} />
            <Text style={[styles.logoText, isDark && { color: colors.brand.primary.dark }]}>KiraAI</Text>
          </View>

          {/* Right Header Actions: Theme Toggle, ? Help & User Avatar */}
          <View style={styles.headerRightActions}>
            <TouchableOpacity
              activeOpacity={0.7}
              style={[styles.helpIconButton, isDark && { backgroundColor: "rgba(255,255,255,0.1)" }]}
              onPress={toggleTheme}
              accessibilityLabel="Karanlık/Aydınlık Tema Değiştir"
            >
              {isDark ? (
                <Sun size={20} color="#FBBF24" />
              ) : (
                <Moon size={20} color={colors.brand.primary.light} />
              )}
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.7}
              style={[styles.helpIconButton, isDark && { backgroundColor: "rgba(255,255,255,0.1)" }]}
              onPress={onNavigateToOnboarding}
              accessibilityLabel="Uygulama Rehberi ve Onboarding"
            >
              <HelpCircle size={22} color={colors.brand.primary[themeMode]} />
            </TouchableOpacity>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Kullanıcı Profili ve PRO Durumu"
              onPress={() => setPaywallVisible(true)}
              style={styles.avatarContainer}
            >
              <View style={[styles.avatarCircle, isDark && { backgroundColor: colors.surface.inset.dark }]}>
                <Text style={[styles.avatarInitials, isDark && { color: colors.text.primary.dark }]}>MK</Text>
              </View>
              <View style={styles.proCrownBadge}>
                <Crown size={8} color="#FFFFFF" />
              </View>
            </Pressable>
          </View>
        </View>

        {/* 2. Hero Score Section */}
        <View style={[styles.heroScore, { backgroundColor: themeColors.surface.l1_card, borderColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)" }]}>
          <ScoreRadial score={contractScore} />

          <View style={styles.scoreMetadata}>
            <Text style={[styles.contractName, { color: themeColors.text.primary }]} numberOfLines={1}>{contractName}</Text>
            <Text style={[styles.contractAddress, { color: themeColors.text.secondary }]}>Yerel Cihaz İncelemesi (TBK Uyumlu)</Text>
            <Text style={[styles.contractDate, { color: themeColors.text.tertiary }]}>
              {latestAnalysis ? `Analiz Tarihi: ${new Date().toLocaleDateString("tr-TR")}` : "Son Güncelleme: 18 Ağustos 2026"}
            </Text>
          </View>

          {/* Contextual Tip */}
          <View style={[styles.contextualTip, { backgroundColor: isDark ? "rgba(2, 132, 199, 0.15)" : "rgba(2, 132, 199, 0.08)" }]}>
            <Lightbulb size={16} color={themeColors.brand.primary} />
            <Text style={[styles.contextualTipText, { color: themeColors.brand.primary }]}>
              Tahliye taahhütnamesi ve muacceliyet maddeleri kiracı aleyhine emredici yasa maddelerine aykırılık teşkil edebilir.
            </Text>
          </View>
        </View>

        {/* 3. Quick Actions (2 Columns) */}
        <View style={styles.quickActions}>
          {/* Action 1: Scan New Contract */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Yeni Sözleşme Tara"
            onPress={onNavigateToUpload}
            style={[styles.actionCard, { backgroundColor: themeColors.surface.l1_card, borderColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)" }]}
          >
            <View style={[styles.actionIconBox, { backgroundColor: isDark ? "rgba(2, 132, 199, 0.15)" : "rgba(2, 132, 199, 0.08)" }]}>
              <UploadCloud size={24} color={themeColors.brand.primary} />
            </View>
            <Text style={[styles.actionLabel, { color: themeColors.text.primary }]}>Sözleşme Tara</Text>
            <Text style={[styles.actionDesc, { color: themeColors.text.secondary }]}>PDF veya metin yükle</Text>
          </Pressable>

          {/* Action 2: Ask Lawyer (PRO) */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Avukata Danış"
            onPress={() => setPaywallVisible(true)}
            style={[styles.actionCard, { backgroundColor: themeColors.surface.l1_card, borderColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)" }]}
          >
            <View style={styles.proBadgeCard}>
              <Text style={styles.proBadgeCardText}>PRO</Text>
            </View>
            <View style={[styles.actionIconBox, { backgroundColor: isDark ? "rgba(2, 132, 199, 0.15)" : "rgba(2, 132, 199, 0.08)" }]}>
              <FileSearch size={24} color={themeColors.brand.primary} />
            </View>
            <Text style={[styles.actionLabel, { color: themeColors.text.primary }]}>Avukata Danış</Text>
            <Text style={[styles.actionDesc, { color: themeColors.text.secondary }]}>Hukuki uzman görüşü al</Text>
          </Pressable>
        </View>

        {/* 4. Recent Analyses */}
        <View style={styles.recentAnalysesSection}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: themeColors.text.primary }]}>İncelenen Maddeler</Text>
            <Pressable onPress={() => onNavigateToAnalysis(latestAnalysis?.id || "demo-id")}>
              <Text style={[styles.viewAllText, { color: themeColors.brand.primary }]}>Tümünü Gör</Text>
            </Pressable>
          </View>

          {/* List of Analyzed Clauses */}
          {clauses.length > 0 ? (
            clauses.slice(0, 3).map((item) => (
              <ContractClauseCard
                key={item.id}
                clauseNumber={item.clauseNumber}
                title={item.title}
                riskLevel={item.riskLevel}
                riskScore={item.riskScore}
                originalText={item.originalText}
                legalReferenceTitle={item.legalReferenceTitle}
                legalReferenceCitation={item.legalReferenceCitation}
                plainLanguageExplanation={item.plainLanguageExplanation}
                suggestedRevision={item.suggestedRevision}
                onAskLawyer={() => setPaywallVisible(true)}
              />
            ))
          ) : (
            <>
              <ContractClauseCard
                clauseNumber="1"
                title="Tahliye Taahhütnamesi ve Tarih Boşluğu"
                riskLevel="critical"
                riskScore={92}
                originalText="Kiracı, kiralanan taşınmazı sözleşme bitiminde kayıtsız şartsız tahliye edeceğini peşinen taahhüt eder."
                legalReferenceTitle="TBK Madde 352 & Yargıtay HGK E. 2020/6-123"
                legalReferenceCitation="[Kaynak: tbk 352]"
                plainLanguageExplanation="Kira sözleşmesiyle aynı gün imzalanan tahliye taahhütnameleri Yargıtay içtihatlarına göre baskı altında verildiği karinesiyle geçersiz sayılabilir."
                suggestedRevision="Tahliye taahhüdü sözleşme kurulduktan sonraki makul bir tarihte ayrıca düzenlenmelidir."
                onAskLawyer={() => setPaywallVisible(true)}
              />

              <ContractClauseCard
                clauseNumber="2"
                title="Kira Artış Oranı ve TÜFE Sınırı"
                riskLevel="warning"
                riskScore={45}
                originalText="Yıllık kira artışı TÜFE + %10 oranında yapılacaktır."
                legalReferenceTitle="TBK Madde 344 - Kira Bedelinin Belirlenmesi"
                legalReferenceCitation="[Kaynak: tbk 344]"
                plainLanguageExplanation="Kira artış oranı bir önceki kira yılının TÜFE on iki aylık ortalamasını geçemez. Fazla artış talebi yasal olarak geçersizdir."
                suggestedRevision="Yenilenen kira dönemlerinde uygulanacak kira bedeli artışı, bir önceki kira yılındaki TÜFE 12 aylık ortalamasını geçemez."
                onAskLawyer={() => setPaywallVisible(true)}
              />
            </>
          )}
        </View>

        {/* Legal Disclaimer Footer Card */}
        <View style={[styles.disclaimerFooterCard, isDark && { backgroundColor: "rgba(220, 38, 38, 0.15)", borderColor: "rgba(220, 38, 38, 0.3)" }]}>
          <ShieldAlert size={16} color="#EF4444" />
          <Text style={[styles.disclaimerFooterText, isDark && { color: "#FCA5A5" }]}>
            📌 YASAL BİLGİLENDİRME: Bu platform 1136 sayılı Avukatlık Kanunu kapsamında resmi hukuki danışmanlık hizmeti sunmamaktadır. Üretilen tüm analiz ve öneriler 6098 sayılı Türk Borçlar Kanunu standartlarında tamamen ön bilgilendirme amaçlıdır.
          </Text>
        </View>
      </ScrollView>

      {/* Paywall BottomSheet */}
      <BottomSheet
        visible={paywallVisible}
        title="KiraAI PRO"
        onClose={() => setPaywallVisible(false)}
      >
        <View style={{ alignItems: "center", paddingVertical: spacing.scale.md }}>
          <Crown size={48} color={colors.brand.accent_warm.light} />
          <Text style={{ fontSize: typography.scale.h2.sizePx, fontWeight: "700", marginTop: spacing.scale.md, textAlign: "center" }}>
            KiraAI PRO
          </Text>
          <Text style={{ fontSize: typography.scale.body_m.sizePx, color: colors.text.secondary.light, textAlign: "center", marginTop: spacing.scale.xs }}>
            Uzman avukat incelemesi ve canlı hukuki danışmanlık özellikleri çok yakında hizmetinizde olacaktır.
          </Text>
          <View style={{ width: "100%", marginTop: spacing.scale.xl, backgroundColor: colors.surface.inset.light, padding: spacing.scale.md, borderRadius: 12, alignItems: "center" }}>
            <Text style={{ fontFamily: typography.fontFamily.sans, fontSize: 14, fontWeight: "700", color: colors.brand.primary.light }}>
              🚀 Çok Yakında Hizmetinizde Olacak
            </Text>
          </View>
        </View>
      </BottomSheet>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.surface.l0_base.light,
  },
  scrollContainer: {
    paddingBottom: spacing.scale.xxxxl,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.scale.lg,
    paddingTop: Platform.OS === "android" ? (StatusBar.currentHeight || 28) + 12 : spacing.scale.md,
    paddingBottom: spacing.scale.sm,
  },
  logoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.scale.xs,
  },
  logoText: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.h3.sizePx,
    fontWeight: "700",
    color: colors.brand.primary.light,
    letterSpacing: -0.5,
  },
  headerRightActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.scale.sm,
  },
  helpIconButton: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    backgroundColor: "rgba(37, 99, 235, 0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarContainer: {
    position: "relative",
  },
  avatarCircle: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    backgroundColor: colors.surface.inset.light,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.06)",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitials: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.caption.sizePx,
    fontWeight: "600",
    color: colors.text.primary.light,
  },
  proCrownBadge: {
    position: "absolute",
    top: -2,
    right: -2,
    width: 14,
    height: 14,
    borderRadius: radius.full,
    backgroundColor: colors.brand.accent_warm.light,
    alignItems: "center",
    justifyContent: "center",
  },
  heroScore: {
    alignItems: "center",
    paddingHorizontal: spacing.scale.lg,
    paddingVertical: spacing.scale.lg,
    marginTop: spacing.scale.xs,
  },
  scoreMetadata: {
    alignItems: "center",
    marginTop: spacing.scale.md,
  },
  contractName: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.h3.sizePx,
    fontWeight: "700",
    color: colors.text.primary.light,
    marginBottom: spacing.scale.xxs,
    textAlign: "center",
  },
  contractAddress: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.caption.sizePx,
    color: colors.text.secondary.light,
    marginBottom: spacing.scale.xxs,
  },
  contractDate: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.caption.sizePx,
    color: colors.text.tertiary.light,
  },
  contextualTip: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.scale.xs,
    backgroundColor: colors.surface.l1_card.light,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.06)",
    borderRadius: radius.md,
    paddingVertical: spacing.scale.sm,
    paddingHorizontal: spacing.scale.md,
    marginTop: spacing.scale.lg,
  },
  contextualTipText: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.caption.sizePx,
    color: colors.text.secondary.light,
    flex: 1,
    lineHeight: typography.scale.caption.sizePx * 1.4,
  },
  quickActions: {
    flexDirection: "row",
    gap: spacing.scale.md,
    paddingHorizontal: spacing.scale.lg,
    marginVertical: spacing.scale.md,
  },
  actionCard: {
    flex: 1,
    backgroundColor: colors.surface.l1_card.light,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.06)",
    borderRadius: radius.lg,
    padding: spacing.scale.lg,
    position: "relative",
  },
  actionIconBox: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.surface.inset.light,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.scale.sm,
  },
  actionLabel: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.body_m.sizePx,
    fontWeight: "600",
    color: colors.text.primary.light,
    marginBottom: spacing.scale.xxs,
  },
  actionDesc: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.caption.sizePx,
    color: colors.text.tertiary.light,
  },
  proBadgeCard: {
    position: "absolute",
    top: spacing.scale.sm,
    right: spacing.scale.sm,
    backgroundColor: colors.brand.accent_warm.light,
    paddingHorizontal: spacing.scale.xs,
    paddingVertical: 2,
    borderRadius: radius.sm,
  },
  proBadgeCardText: {
    fontFamily: typography.fontFamily.sans,
    fontSize: 10,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  recentAnalysesSection: {
    paddingHorizontal: spacing.scale.lg,
    marginTop: spacing.scale.md,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.scale.md,
  },
  sectionTitle: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.h3.sizePx,
    fontWeight: "700",
    color: colors.text.primary.light,
  },
  viewAllText: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.body_s.sizePx,
    color: colors.brand.primary.light,
    fontWeight: "600",
  },
  disclaimerFooterCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.scale.xs,
    backgroundColor: "#FEF2F2",
    borderRadius: radius.md,
    padding: spacing.scale.sm,
    marginHorizontal: spacing.scale.lg,
    marginTop: spacing.scale.lg,
    borderWidth: 1,
    borderColor: "rgba(220, 38, 38, 0.15)",
  },
  disclaimerFooterText: {
    flex: 1,
    fontFamily: typography.fontFamily.sans,
    fontSize: 11,
    color: "#991B1B",
    lineHeight: 16,
    fontWeight: "500",
  },
});
