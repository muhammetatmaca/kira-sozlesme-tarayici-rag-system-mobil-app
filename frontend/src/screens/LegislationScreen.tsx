// Source: frontend.yaml → screens.LegislationScreen (Mevzuat & Kanun Maddeleri Ekranı)

import React, { useState } from "react";
import {
  FlatList,
  Linking,
  Platform,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { BookOpen, ExternalLink, Scale, Search, ShieldCheck } from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import referencesData from "../data/legal_references_embedded.json";
import { colors } from "../tokens/colors";
import { radius } from "../tokens/radius";
import { spacing } from "../tokens/spacing";
import { typography } from "../tokens/typography";

export interface LegalArticle {
  id: string;
  source_type: string;
  article_number: string;
  title: string;
  content: string;
  keywords: string[];
}

export const LegislationScreen: React.FC = () => {
  const { isDark, themeColors } = useTheme();
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const articles: LegalArticle[] = referencesData as LegalArticle[];

  const filteredArticles = articles.filter((art) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      art.title.toLowerCase().includes(q) ||
      art.article_number.toLowerCase().includes(q) ||
      art.content.toLowerCase().includes(q) ||
      art.keywords.some((k: string) => k.toLowerCase().includes(q))
    );
  });

  const handleOpenMevzuat = (articleNumber: string) => {
    const match = articleNumber.match(/\d+/);
    const artNum = match ? match[0] : "";
    const url = artNum
      ? `https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=6098&MevzuatTur=1&MevzuatTertip=5#Madde_${artNum}`
      : `https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=6098&MevzuatTur=1&MevzuatTertip=5`;
    Linking.openURL(url).catch(() => {});
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: themeColors.surface.l0_base }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: themeColors.surface.l3_overlay, borderBottomColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)" }]}>
        <View style={styles.titleRow}>
          <Scale size={24} color={themeColors.brand.primary} />
          <Text style={[styles.headerTitle, { color: themeColors.text.primary }]}>Mevzuat & Kanun Maddeleri</Text>
        </View>
        <Text style={[styles.headerSubtitle, { color: themeColors.text.secondary }]}>
          6098 Sayılı Türk Borçlar Kanunu ve ilgili kira mevzuatı emredici hükümleri.
        </Text>

        {/* Search Bar */}
        <View style={[styles.searchBox, { backgroundColor: isDark ? "rgba(255,255,255,0.08)" : colors.surface.inset.light }]}>
          <Search size={18} color={themeColors.text.tertiary} />
          <TextInput
            style={[styles.searchInput, { color: themeColors.text.primary }]}
            placeholder="Kanun maddesi, konu veya kelime ara..."
            placeholderTextColor={themeColors.text.tertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      {/* Article List */}
      <FlatList
        data={filteredArticles}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          const isExpanded = expandedId === item.id;

          return (
            <TouchableOpacity
              activeOpacity={0.85}
              style={[
                styles.articleCard,
                { backgroundColor: themeColors.surface.l1_card, borderColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)" },
                isExpanded && { borderColor: themeColors.brand.primary, backgroundColor: isDark ? "#1E293B" : "#F8FAFC" },
              ]}
              onPress={() => setExpandedId(isExpanded ? null : item.id)}
            >
              {/* Badge & Title */}
              <View style={styles.cardHeader}>
                <View style={[styles.sourceBadge, { backgroundColor: isDark ? "rgba(2, 132, 199, 0.2)" : "rgba(37, 99, 235, 0.08)" }]}>
                  <ShieldCheck size={14} color={themeColors.brand.primary} />
                  <Text style={[styles.sourceBadgeText, { color: themeColors.brand.primary }]}>
                    {item.source_type.toUpperCase()} Madde {item.article_number}
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.externalButton}
                  onPress={() => handleOpenMevzuat(item.article_number)}
                >
                  <ExternalLink size={14} color={themeColors.text.secondary} />
                  <Text style={[styles.externalButtonText, { color: themeColors.text.secondary }]}>Mevzuat.gov.tr</Text>
                </TouchableOpacity>
              </View>

              <Text style={[styles.articleTitle, { color: themeColors.text.primary }]}>{item.title}</Text>
              <Text style={[styles.articleContent, { color: themeColors.text.secondary }]}>{item.content}</Text>

              {/* Keywords chips */}
              <View style={styles.keywordRow}>
                {item.keywords.slice(0, 4).map((kw: string, i: number) => (
                  <View key={i} style={[styles.keywordChip, { backgroundColor: isDark ? "rgba(255,255,255,0.08)" : colors.surface.inset.light }]}>
                    <Text style={[styles.keywordText, { color: themeColors.text.tertiary }]}>#{kw}</Text>
                  </View>
                ))}
              </View>
            </TouchableOpacity>
          );
        }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === "android" ? (StatusBar.currentHeight || 28) + 8 : 0,
  },
  header: {
    paddingHorizontal: spacing.scale.lg,
    paddingBottom: spacing.scale.md,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.06)",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.scale.xs,
    marginBottom: spacing.scale.xxs,
  },
  headerTitle: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.h3.sizePx,
    fontWeight: "700",
  },
  headerSubtitle: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.caption.sizePx,
    marginBottom: spacing.scale.sm,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: radius.md,
    paddingHorizontal: spacing.scale.sm,
    height: 42,
    gap: spacing.scale.xs,
  },
  searchInput: {
    flex: 1,
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.body_s.sizePx,
  },
  listContainer: {
    padding: spacing.scale.lg,
    gap: spacing.scale.md,
    paddingBottom: 100,
  },
  articleCard: {
    borderRadius: radius.lg,
    padding: spacing.scale.md,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.scale.xs,
  },
  sourceBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: radius.full,
  },
  sourceBadgeText: {
    fontFamily: typography.fontFamily.sans,
    fontSize: 11,
    fontWeight: "700",
  },
  externalButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  externalButtonText: {
    fontFamily: typography.fontFamily.sans,
    fontSize: 11,
    fontWeight: "600",
  },
  articleTitle: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.body_m.sizePx,
    fontWeight: "700",
    marginBottom: 4,
  },
  articleContent: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.body_s.sizePx,
    lineHeight: 18,
    marginBottom: spacing.scale.sm,
  },
  keywordRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  keywordChip: {
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: radius.sm,
  },
  keywordText: {
    fontFamily: typography.fontFamily.sans,
    fontSize: 10,
    fontWeight: "600",
  },
});
