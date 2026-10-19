// Source: frontend.yaml → screens.AnalysisResultScreen

import React, { useState } from "react";
import {
  FlatList,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ArrowLeft, FileDown, MessageSquare, Share2 } from "lucide-react-native";
import { Button } from "../components/Button";
import { ContractClauseCard } from "../components/ContractClauseCard";
import { FilterChipGroup, FilterChipItem } from "../components/FilterChipGroup";
import { ScoreRadial } from "../components/ScoreRadial";
import { ToastNotification } from "../components/ToastNotification";
import {
  AnalyzedClause,
  ContractAnalysisData,
} from "../services/contractAnalysisService";
import { PDFReportService } from "../services/pdfReportService";
import { colors } from "../tokens/colors";
import { radius } from "../tokens/radius";
import { spacing } from "../tokens/spacing";
import { typography } from "../tokens/typography";

export interface AnalysisResultScreenProps {
  analysisId?: string;
  analysisData?: ContractAnalysisData;
  onNavigateBack: () => void;
  onDownloadPdf?: () => void;
}

export const AnalysisResultScreen: React.FC<AnalysisResultScreenProps> = ({
  analysisData,
  onNavigateBack,
  onDownloadPdf,
}) => {
  const insets = useSafeAreaInsets();
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [toastVisible, setToastVisible] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const rawClauses: AnalyzedClause[] = analysisData?.clauses || [
    {
      id: "1",
      clauseNumber: "1",
      title: "Tahliye Taahhütnamesi Zorunluluğu",
      riskLevel: "critical",
      riskScore: 92,
      originalText: "Kiracı sözleşmenin imzalanmasıyla birlikte mecuru ilk yıl sonunda tahliye edeceğini taahhüt eder.",
      legalReferenceTitle: "TBK Madde 352 & Yargıtay HGK",
      legalReferenceCitation: "[Kaynak: tbk 352]",
      plainLanguageExplanation: "Sözleşmeyle aynı gün verilen tahliye taahhütleri kiracının serbest iradesini yansıtmadığı gerekçesiyle geçersiz sayılmaktadır.",
      suggestedRevision: "Tahliye taahhüdü sözleşme bağıtlandıktan ve kiracı taşınmaza yerleştikten sonraki bir tarihte ayrıca tanzim edilmelidir.",
    },
    {
      id: "2",
      clauseNumber: "2",
      title: "Muacceliyet Şartı",
      riskLevel: "critical",
      riskScore: 88,
      originalText: "Bir kira taksiti ödenmediği takdirde o kira yılına ait tüm taksitler muaccel hale gelir.",
      legalReferenceTitle: "TBK Madde 346 - Kiracı Aleyhine Değişiklik Yasağı",
      legalReferenceCitation: "[Kaynak: tbk 346]",
      plainLanguageExplanation: "Konut kiralarında tek bir taksitin ödenmemesi halinde kalan tüm kiranın muaccel olacağı yönündeki şartlar kanunen kesin hükümsüzdür.",
      suggestedRevision: "Bu madde yasa gereği geçersizdir; sözleşmeden tamamen çıkarılmalıdır.",
    },
    {
      id: "3",
      clauseNumber: "3",
      title: "Depozito / Güvence Bedeli",
      riskLevel: "warning",
      riskScore: 65,
      originalText: "Kiracı 4 aylık kira tutarında depozitoyu ev sahibine elden teslim eder.",
      legalReferenceTitle: "TBK Madde 342 - Güvence Verme Sınırı",
      legalReferenceCitation: "[Kaynak: tbk 342]",
      plainLanguageExplanation: "Depozito en fazla 3 aylık kira bedeli olabilir ve vadeli banka hesabına yatırılmalıdır.",
      suggestedRevision: "Depozito miktarı 3 ayı geçmeyecek şekilde banka vadeli hesabında bloke edilmelidir.",
    },
    {
      id: "4",
      clauseNumber: "4",
      title: "Kira Ödeme Vadesi",
      riskLevel: "safe",
      riskScore: 15,
      originalText: "Kira her ayın ilk 5 günü içerisinde banka hesabına ödenecektir.",
      legalReferenceTitle: "TBK Madde 313 - Kiracının Borçları",
      legalReferenceCitation: "[Kaynak: tbk 313]",
      plainLanguageExplanation: "Kira ödeme vadesi tarafların mutabakatına ve kanuna uygundur.",
    },
  ];

  const overallScore = analysisData?.overallScore ?? 74;

  const criticalCount = rawClauses.filter((c) => c.riskLevel === "critical").length;
  const warningCount = rawClauses.filter((c) => c.riskLevel === "warning").length;
  const safeCount = rawClauses.filter((c) => c.riskLevel === "safe").length;

  const filterItems: FilterChipItem[] = [
    { id: "all", label: "Tüm Maddeler", count: rawClauses.length },
    { id: "critical", label: "Yüksek Risk", count: criticalCount },
    { id: "warning", label: "Dikkat / Uyarı", count: warningCount },
    { id: "safe", label: "Güvenli", count: safeCount },
  ];

  const filteredClauses = rawClauses.filter((clause) => {
    if (selectedFilter === "all") return true;
    return clause.riskLevel === selectedFilter;
  });

  const handleDownload = async () => {
    try {
      setIsExporting(true);
      await PDFReportService.generateAndShareReport(analysisData);
      setToastVisible(true);
      if (onDownloadPdf) onDownloadPdf();
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <View style={[styles.safeArea, { paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 12) }]}>
      {/* 1. Sticky Header Zone */}
      <View style={styles.stickyHeader}>
        <Button
          variant="ghost"
          size="sm"
          icon={<ArrowLeft size={20} color={colors.text.primary.light} />}
          iconOnly
          ariaLabel="Geri Dön"
          onPress={onNavigateBack}
        />

        <View style={styles.compactScore}>
          <ScoreRadial score={overallScore} size={36} strokeWidth={4} compact />
          <View>
            <Text style={styles.compactScoreValue}>{overallScore}/100</Text>
            <Text style={styles.compactScoreLabel} numberOfLines={1}>
              {analysisData?.filename || "Kira Sözleşmesi"}
            </Text>
          </View>
        </View>

        <Button
          variant="ghost"
          size="sm"
          icon={<Share2 size={18} color={colors.text.primary.light} />}
          iconOnly
          ariaLabel="Paylaş"
          onPress={handleDownload}
        />
      </View>

      {/* 2. Sticky Filter Zone */}
      <View style={styles.filterZone}>
        <FilterChipGroup
          items={filterItems}
          selectedId={selectedFilter}
          onSelect={setSelectedFilter}
        />
      </View>

      {/* 3. Content Zone - Virtualized Clause List */}
      <FlatList
        data={filteredClauses}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.contentZone}
        renderItem={({ item }) => (
          <ContractClauseCard
            clauseNumber={item.clauseNumber}
            title={item.title}
            riskLevel={item.riskLevel}
            riskScore={item.riskScore}
            originalText={item.originalText}
            legalReferenceTitle={item.legalReferenceTitle}
            legalReferenceCitation={item.legalReferenceCitation}
            plainLanguageExplanation={item.plainLanguageExplanation}
            suggestedRevision={item.suggestedRevision}
          />
        )}
      />

      {/* 4. Floating Action Bar */}
      <View style={styles.floatingActionBar}>
        <Button
          variant="primary"
          size="md"
          icon={<FileDown size={18} color="#fff" />}
          label={isExporting ? "Rapor Hazırlanıyor..." : "PDF Rapor İndir"}
          loading={isExporting}
          onPress={handleDownload}
          style={styles.primaryAction}
        />
        <Button
          variant="secondary"
          size="md"
          icon={<MessageSquare size={18} color={colors.brand.primary.light} />}
          iconOnly
          ariaLabel="Avukata Sor"
          style={styles.secondaryAction}
        />
      </View>

      {/* Feedback Toast */}
      <ToastNotification
        visible={toastVisible}
        variant="success"
        message="PDF analiz raporu başarıyla indirildi."
        onDismiss={() => setToastVisible(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.surface.l0_base.light,
  },
  stickyHeader: {
    height: 60,
    paddingTop: 0,
    paddingHorizontal: spacing.scale.lg,
    backgroundColor: colors.surface.l3_overlay.light,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.06)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    zIndex: 100,
  },
  compactScore: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.scale.sm,
    flex: 1,
    marginHorizontal: spacing.scale.sm,
  },
  compactScoreValue: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.h3.sizePx,
    fontWeight: "700",
    color: colors.text.primary.light,
  },
  compactScoreLabel: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.caption.sizePx,
    color: colors.text.secondary.light,
    maxWidth: 180,
  },
  filterZone: {
    backgroundColor: colors.surface.l3_overlay.light,
    paddingVertical: spacing.scale.sm,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.06)",
    zIndex: 99,
  },
  contentZone: {
    padding: spacing.scale.lg,
    paddingBottom: 120,
  },
  floatingActionBar: {
    position: "absolute",
    bottom: spacing.scale.xxl,
    left: spacing.scale.lg,
    right: spacing.scale.lg,
    backgroundColor: colors.surface.l2_elevated.light,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.06)",
    borderRadius: radius.lg,
    padding: spacing.scale.md,
    flexDirection: "row",
    gap: spacing.scale.sm,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 12,
    zIndex: 90,
  },
  primaryAction: {
    flex: 2,
  },
  secondaryAction: {
    flex: 1,
  },
});
