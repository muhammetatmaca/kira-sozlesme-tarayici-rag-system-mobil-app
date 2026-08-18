// Source: frontend.yaml → components.ContractClauseCard (Interactive Legal Reference & Citations)

import React, { useState } from "react";
import {
  Clipboard,
  Linking,
  Modal,
  Pressable,
  Share,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  BookOpen,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  HelpCircle,
  Scale,
  Share2,
  X,
} from "lucide-react-native";
import { Button } from "./Button";
import { RiskBadge, RiskLevel } from "./RiskBadge";
import { useTheme } from "../context/ThemeContext";
import { colors } from "../tokens/colors";
import { radius } from "../tokens/radius";
import { spacing } from "../tokens/spacing";
import { typography } from "../tokens/typography";

export interface ContractClauseCardProps {
  clauseNumber: string;
  title: string;
  riskLevel: RiskLevel;
  riskScore: number;
  originalText: string;
  legalReferenceTitle?: string;
  legalReferenceCitation?: string;
  plainLanguageExplanation: string;
  suggestedRevision?: string;
  onAskLawyer?: () => void;
}

export const ContractClauseCard: React.FC<ContractClauseCardProps> = ({
  clauseNumber,
  title,
  riskLevel,
  riskScore,
  originalText,
  legalReferenceTitle,
  legalReferenceCitation,
  plainLanguageExplanation,
  suggestedRevision,
  onAskLawyer,
}) => {
  const { isDark, themeColors } = useTheme();
  const [isExpanded, setIsExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const [legalModalVisible, setLegalModalVisible] = useState(false);

  const handleCopy = () => {
    if (suggestedRevision) {
      Clipboard.setString(suggestedRevision);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Kira Sözleşmesi İncelemesi - Madde ${clauseNumber} (${title})\nRisk: ${riskLevel.toUpperCase()}\n\nSözleşme Metni: "${originalText}"\n\nYasal Durum: ${plainLanguageExplanation}\n\nÖnerilen Düzeltme: ${suggestedRevision || "Yok"}`,
      });
    } catch {
      // ignore
    }
  };

  const handleOpenMevzuat = () => {
    const match = (legalReferenceCitation || legalReferenceTitle || "").match(/\d+/);
    const artNum = match ? match[0] : "";
    const searchUrl = artNum
      ? `https://www.google.com/search?q=TBK+Madde+${artNum}+mevzuat+gov+tr`
      : "https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=6098&MevzuatTur=1&MevzuatTertip=5";
    Linking.openURL(searchUrl).catch(() => {});
  };

  const riskToken = themeColors.risk[riskLevel === "info" ? "safe" : riskLevel];

  return (
    <View style={[styles.container, { backgroundColor: themeColors.surface.l1_card, borderColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)" }, isExpanded && styles.containerExpanded]}>
      {/* Collapsed Header Bar / Tap Area */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Madde ${clauseNumber}: ${title}`}
        onPress={() => setIsExpanded(!isExpanded)}
        style={styles.collapsedHeader}
      >
        <RiskBadge variant={riskLevel} size="sm" />
        <Text numberOfLines={isExpanded ? undefined : 1} style={[styles.collapsedTitle, { color: themeColors.text.primary }]}>
          {title}
        </Text>
        <View style={[styles.chevronWrapper, isExpanded && styles.chevronRotated]}>
          <ChevronDown size={20} color={themeColors.text.tertiary} />
        </View>
      </Pressable>

      {/* Expanded Accordion Body */}
      {isExpanded && (
        <View style={styles.expandedBody}>
          {/* Header Bar */}
          <View style={styles.headerBar}>
            <Text style={[styles.clauseNumberText, { color: themeColors.brand.primary }]}>MADDE {clauseNumber}</Text>
            <RiskBadge variant={riskLevel} size="sm" />
          </View>

          {/* Content Area */}
          <View style={styles.contentArea}>
            {/* 1. Original Text */}
            <View style={styles.blockWrapper}>
              <Text style={[styles.sectionLabel, { color: themeColors.text.tertiary }]}>📜 SÖZLEŞMEDE YAZAN</Text>
              <View
                style={[
                  styles.originalTextContainer,
                  {
                    backgroundColor: riskToken.subtle,
                    borderLeftColor: riskToken.border,
                  },
                ]}
              >
                <Text style={[styles.originalTextContent, { color: themeColors.text.primary }]}>{originalText}</Text>
              </View>
            </View>

            {/* 2. Interactive Legal Reference */}
            {legalReferenceCitation && (
              <View style={styles.blockWrapper}>
                <Text style={[styles.sectionLabel, { color: themeColors.text.tertiary }]}>⚖️ KANUNDAKİ KARŞILIĞI (DOKUNUN)</Text>
                <Pressable
                  onPress={() => setLegalModalVisible(true)}
                  style={[styles.legalRefContainer, { backgroundColor: isDark ? "rgba(2, 132, 199, 0.12)" : colors.surface.l0_base.light, borderColor: isDark ? "rgba(2, 132, 199, 0.25)" : "rgba(37, 99, 235, 0.1)" }]}
                >
                  <View style={styles.legalRefHeaderRow}>
                    <Scale size={18} color={themeColors.brand.primary} />
                    <Text style={[styles.legalRefContent, { color: themeColors.text.primary }]} numberOfLines={2}>
                      {legalReferenceTitle || "Türk Borçlar Kanunu ve Emsal Yargıtay Kararları"}
                    </Text>
                  </View>

                  <View style={styles.citationBadge}>
                    <Text style={[styles.citationText, { color: themeColors.brand.primary }]}>
                      {legalReferenceCitation}
                    </Text>
                    <ExternalLink size={14} color={themeColors.brand.primary} />
                  </View>
                </Pressable>
              </View>
            )}

            {/* 3. Plain Language Explanation */}
            <View style={styles.blockWrapper}>
              <Text style={[styles.sectionLabel, { color: themeColors.text.tertiary }]}>💡 NE ANLAMA GELİYOR?</Text>
              <Text style={[styles.plainLanguageContent, { color: themeColors.text.secondary }]}>
                {plainLanguageExplanation}
              </Text>
            </View>

            {/* 4. Suggested Revision */}
            {suggestedRevision && (
              <View style={styles.blockWrapper}>
                <Text style={[styles.sectionLabel, { color: themeColors.text.tertiary }]}>✍️ ÖNERİLEN DÜZELTME</Text>
                <View style={[styles.suggestedContainer, { backgroundColor: isDark ? "rgba(22, 163, 74, 0.15)" : colors.surface.l0_base.light, borderColor: isDark ? "rgba(22, 163, 74, 0.3)" : "rgba(22, 163, 74, 0.15)" }]}>
                  <Text style={[styles.suggestedContent, { color: isDark ? "#DCFCE7" : colors.text.primary.light }]}>{suggestedRevision}</Text>
                  <Pressable
                    onPress={handleCopy}
                    accessibilityRole="button"
                    accessibilityLabel="Öneriyi Kopyala"
                    style={styles.copyButton}
                  >
                    {copied ? (
                      <Check size={16} color={themeColors.risk.safe.base} />
                    ) : (
                      <Copy size={16} color={themeColors.brand.primary} />
                    )}
                    <Text style={[styles.copyButtonText, { color: copied ? themeColors.risk.safe.base : themeColors.brand.primary }]}>
                      {copied ? "Kopyalandı" : "Metni Kopyala"}
                    </Text>
                  </Pressable>
                </View>
              </View>
            )}
          </View>

          {/* Action Row */}
          <View style={styles.actionRow}>
            {onAskLawyer && (
              <Button
                variant="secondary"
                size="sm"
                icon={<HelpCircle size={16} color={colors.brand.primary.light} />}
                label="Avukata Danış"
                onPress={onAskLawyer}
              />
            )}
            <Button
              variant="ghost"
              size="sm"
              icon={<Share2 size={16} color={themeColors.text.secondary} />}
              label="Paylaş"
              onPress={handleShare}
            />
          </View>
        </View>
      )}

      {/* Interactive Legal Law Detail Modal */}
      <Modal
        visible={legalModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setLegalModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleRow}>
                <Scale size={22} color={colors.brand.primary.light} />
                <Text style={styles.modalTitle}>Kanun & İçtihat Detayı</Text>
              </View>
              <Pressable onPress={() => setLegalModalVisible(false)} hitSlop={8}>
                <X size={22} color={colors.text.secondary.light} />
              </Pressable>
            </View>

            <View style={styles.lawDetailBody}>
              <View style={styles.lawBadge}>
                <BookOpen size={16} color={colors.brand.primary.light} />
                <Text style={styles.lawBadgeText}>{legalReferenceCitation || "TBK Hükmü"}</Text>
              </View>

              <Text style={styles.lawTitleText}>{legalReferenceTitle}</Text>

              <View style={styles.lawTextContainer}>
                <Text style={styles.lawSectionHeading}>HUKUKİ GEREKÇE VE DAYANAK:</Text>
                <Text style={styles.lawTextContent}>
                  {plainLanguageExplanation}
                </Text>
              </View>

              <Text style={styles.lawNote}>
                📌 6098 Sayılı Türk Borçlar Kanunu'nun kiracıyı koruyucu emredici hükümleri gereğince sözleşmedeki aykırı şartlar geçersiz kabul edilmektedir.
              </Text>
            </View>

            <View style={styles.modalFooter}>
              <Button
                variant="ghost"
                size="md"
                label="Kapat"
                onPress={() => setLegalModalVisible(false)}
              />
              <Button
                variant="primary"
                size="md"
                icon={<ExternalLink size={16} color="#fff" />}
                label="Mevzuatta İncele"
                onPress={handleOpenMevzuat}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface.l1_card.light,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.06)",
    borderRadius: radius.lg,
    marginBottom: spacing.scale.md,
    overflow: "hidden",
  },
  containerExpanded: {
    borderColor: "rgba(0,0,0,0.12)",
  },
  collapsedHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.scale.lg,
    gap: spacing.scale.sm,
  },
  collapsedTitle: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.body_m.sizePx,
    fontWeight: "600",
    color: colors.text.primary.light,
    flex: 1,
  },
  chevronWrapper: {
    alignItems: "center",
    justifyContent: "center",
  },
  chevronRotated: {
    transform: [{ rotate: "180deg" }],
  },
  expandedBody: {
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.04)",
    paddingHorizontal: spacing.scale.lg,
    paddingBottom: spacing.scale.lg,
  },
  headerBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: spacing.scale.md,
  },
  clauseNumberText: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.caption.sizePx,
    fontWeight: "700",
    color: colors.text.tertiary.light,
    letterSpacing: 0.5,
  },
  contentArea: {
    gap: spacing.scale.md,
  },
  blockWrapper: {
    gap: spacing.scale.xxs,
  },
  sectionLabel: {
    fontFamily: typography.fontFamily.sans,
    fontSize: 11,
    fontWeight: "700",
    color: colors.text.tertiary.light,
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  originalTextContainer: {
    padding: spacing.scale.md,
    borderRadius: radius.sm,
    borderLeftWidth: 3,
  },
  originalTextContent: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.body_s.sizePx,
    color: colors.text.primary.light,
    lineHeight: typography.scale.body_s.sizePx * 1.5,
  },
  legalRefContainer: {
    backgroundColor: colors.surface.l0_base.light,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.08)",
    borderRadius: radius.md,
    padding: spacing.scale.md,
    gap: spacing.scale.xs,
  },
  legalRefHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.scale.xs,
  },
  legalRefContent: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.body_s.sizePx,
    fontWeight: "600",
    color: colors.text.primary.light,
    flex: 1,
  },
  citationBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.scale.xxs,
    backgroundColor: "rgba(37, 99, 235, 0.08)",
    paddingVertical: 4,
    paddingHorizontal: spacing.scale.sm,
    borderRadius: radius.full,
    alignSelf: "flex-start",
  },
  citationText: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.caption.sizePx,
    color: colors.brand.primary.light,
    fontWeight: "600",
  },
  plainLanguageContent: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.body_m.sizePx,
    color: colors.text.secondary.light,
    lineHeight: typography.scale.body_m.sizePx * 1.5,
  },
  suggestedContainer: {
    backgroundColor: colors.surface.l0_base.light,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.06)",
    borderRadius: radius.md,
    padding: spacing.scale.md,
    gap: spacing.scale.sm,
  },
  suggestedContent: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.body_s.sizePx,
    color: colors.text.primary.light,
    lineHeight: typography.scale.body_s.sizePx * 1.4,
  },
  copyButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.scale.xs,
    alignSelf: "flex-start",
  },
  copyButtonText: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.caption.sizePx,
    color: colors.brand.primary.light,
    fontWeight: "600",
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: spacing.scale.sm,
    marginTop: spacing.scale.lg,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.04)",
    paddingTop: spacing.scale.md,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.55)",
    justifyContent: "center",
    padding: spacing.scale.lg,
  },
  modalCard: {
    backgroundColor: colors.surface.l1_card.light,
    borderRadius: radius.xl,
    padding: spacing.scale.lg,
    maxHeight: "85%",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.06)",
    paddingBottom: spacing.scale.sm,
    marginBottom: spacing.scale.md,
  },
  modalTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.scale.xs,
  },
  modalTitle: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.h3.sizePx,
    fontWeight: "700",
    color: colors.text.primary.light,
  },
  lawDetailBody: {
    gap: spacing.scale.md,
    marginBottom: spacing.scale.lg,
  },
  lawBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.scale.xs,
    backgroundColor: "rgba(37, 99, 235, 0.08)",
    paddingVertical: 6,
    paddingHorizontal: spacing.scale.md,
    borderRadius: radius.md,
    alignSelf: "flex-start",
  },
  lawBadgeText: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.body_s.sizePx,
    fontWeight: "700",
    color: colors.brand.primary.light,
  },
  lawTitleText: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.body_m.sizePx,
    fontWeight: "700",
    color: colors.text.primary.light,
  },
  lawTextContainer: {
    backgroundColor: colors.surface.l0_base.light,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.08)",
    borderRadius: radius.md,
    padding: spacing.scale.md,
    gap: spacing.scale.xs,
  },
  lawSectionHeading: {
    fontFamily: typography.fontFamily.sans,
    fontSize: 11,
    fontWeight: "700",
    color: colors.text.tertiary.light,
  },
  lawTextContent: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.body_s.sizePx,
    color: colors.text.secondary.light,
    lineHeight: typography.scale.body_s.sizePx * 1.5,
  },
  lawNote: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.caption.sizePx,
    color: colors.text.tertiary.light,
    lineHeight: typography.scale.caption.sizePx * 1.4,
  },
  modalFooter: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: spacing.scale.sm,
  },
});
