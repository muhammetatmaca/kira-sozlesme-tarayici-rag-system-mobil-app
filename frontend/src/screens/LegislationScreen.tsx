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
import { BookOpen, ExternalLink, Search, ShieldCheck } from "lucide-react-native";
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

export const LegislationScreen: React.FC<{ onNavigateToHome?: () => void }> = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(null);

  const articles: LegalArticle[] = referencesData as LegalArticle[];

  const filteredArticles = articles.filter((art) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      art.title.toLowerCase().includes(q) ||
      art.article_number.toLowerCase().includes(q) ||
      art.content.toLowerCase().includes(q) ||
      art.keywords.some((k) => k.toLowerCase().includes(q))
    );
  });

  const handleOpenMevzuat = (articleNumber: string) => {
    const url = `https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=6098&MevzuatTur=1&MevzuatTertip=5`;
    Linking.openURL(url).catch(() => {});
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <BookOpen size={24} color={colors.brand.primary.light} />
          <Text style={styles.headerTitle}>Mevzuat & Kanun Maddeleri</Text>
        </View>
        <Text style={styles.headerSubtitle}>
          6098 Sayılı Türk Borçlar Kanunu ve ilgili kira mevzuatı emredici hükümleri.
        </Text>

        {/* Search Bar */}
        <View style={styles.searchBox}>
          <Search size={18} color={colors.text.tertiary.light} />
          <TextInput
            style={styles.searchInput}
            placeholder="Kanun maddesi, konu veya kelime ara..."
            placeholderTextColor={colors.text.tertiary.light}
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
          const isExpanded = selectedArticleId === item.id;

          return (
            <TouchableOpacity
              activeOpacity={0.85}
              style={[styles.articleCard, isExpanded && styles.articleCardExpanded]}
              onPress={() => setSelectedArticleId(isExpanded ? null : item.id)}
            >
              {/* Badge & Title */}
              <View style={styles.cardHeader}>
                <View style={styles.sourceBadge}>
                  <ShieldCheck size={14} color={colors.brand.primary.light} />
                  <Text style={styles.sourceBadgeText}>
                    {item.source_type.toUpperCase()} Madde {item.article_number}
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.externalButton}
                  onPress={() => handleOpenMevzuat(item.article_number)}
                >
                  <ExternalLink size={14} color={colors.text.secondary.light} />
                  <Text style={styles.externalButtonText}>Mevzuat.gov.tr</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.articleTitle}>{item.title}</Text>
              <Text style={styles.articleContent}>{item.content}</Text>

              {/* Keywords chips */}
              <View style={styles.keywordRow}>
                {item.keywords.slice(0, 4).map((kw, i) => (
                  <View key={i} style={styles.keywordChip}>
                    <Text style={styles.keywordText}>#{kw}</Text>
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
    backgroundColor: colors.surface.l0_base.light,
    paddingTop: Platform.OS === "android" ? (StatusBar.currentHeight || 28) + 8 : 0,
  },
  header: {
    paddingHorizontal: spacing.scale.lg,
    paddingBottom: spacing.scale.md,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.06)",
    backgroundColor: colors.surface.l3_overlay.light,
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
    color: colors.text.primary.light,
  },
  headerSubtitle: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.caption.sizePx,
    color: colors.text.secondary.light,
    marginBottom: spacing.scale.sm,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface.inset.light,
    borderRadius: radius.md,
    paddingHorizontal: spacing.scale.sm,
    height: 42,
    gap: spacing.scale.xs,
  },
  searchInput: {
    flex: 1,
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.body_s.sizePx,
    color: colors.text.primary.light,
  },
  listContainer: {
    padding: spacing.scale.lg,
    gap: spacing.scale.md,
    paddingBottom: 100,
  },
  articleCard: {
    backgroundColor: colors.surface.l3_overlay.light,
    borderRadius: radius.lg,
    padding: spacing.scale.md,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.06)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  articleCardExpanded: {
    borderColor: colors.brand.primary.light,
    backgroundColor: "#F8FAFC",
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
    backgroundColor: "rgba(37, 99, 235, 0.08)",
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: radius.full,
  },
  sourceBadgeText: {
    fontFamily: typography.fontFamily.sans,
    fontSize: 11,
    fontWeight: "700",
    color: colors.brand.primary.light,
  },
  externalButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  externalButtonText: {
    fontFamily: typography.fontFamily.sans,
    fontSize: 11,
    color: colors.text.secondary.light,
    textDecorationLine: "underline",
  },
  articleTitle: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.body_m.sizePx,
    fontWeight: "700",
    color: colors.text.primary.light,
    marginBottom: spacing.scale.xs,
  },
  articleContent: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.body_s.sizePx,
    color: colors.text.secondary.light,
    lineHeight: typography.scale.body_s.sizePx * 1.5,
    marginBottom: spacing.scale.sm,
  },
  keywordRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  keywordChip: {
    backgroundColor: colors.surface.inset.light,
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: radius.sm,
  },
  keywordText: {
    fontFamily: typography.fontFamily.sans,
    fontSize: 10,
    color: colors.text.tertiary.light,
    fontWeight: "600",
  },
});
