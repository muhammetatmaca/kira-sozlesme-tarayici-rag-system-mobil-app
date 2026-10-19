// Source: frontend.yaml → screens.LegalDisclaimerScreen (Yasal Sorumluluk Reddi & Kullanıcı Onay Ekranı)

import React, { useState } from "react";
import {
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AlertTriangle, Check, FileText, Scale, ShieldAlert } from "lucide-react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useTheme } from "../context/ThemeContext";
import { colors } from "../tokens/colors";
import { radius } from "../tokens/radius";
import { spacing } from "../tokens/spacing";
import { typography } from "../tokens/typography";

export interface LegalDisclaimerScreenProps {
  onAccept: () => void;
}

export const LegalDisclaimerScreen: React.FC<LegalDisclaimerScreenProps> = ({ onAccept }) => {
  const { isDark, themeColors } = useTheme();
  const insets = useSafeAreaInsets();
  const [isChecked, setIsChecked] = useState(false);

  const handleConfirm = async () => {
    if (!isChecked) return;
    await AsyncStorage.setItem("hasAcceptedDisclaimer", "true");
    onAccept();
  };

  return (
    <View style={[styles.safeArea, { backgroundColor: themeColors.surface.l0_base, paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 16) }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Icon & Title */}
        <View style={[styles.headerIconWrapper, { backgroundColor: isDark ? "rgba(2, 132, 199, 0.2)" : "rgba(37, 99, 235, 0.08)" }]}>
          <Scale size={36} color={themeColors.brand.primary} />
        </View>

        <Text style={[styles.headerTitle, { color: themeColors.text.primary }]}>Hukuki Sorumluluk Reddi ve Bilgilendirme Beyanı</Text>
        <Text style={[styles.headerSubtitle, { color: themeColors.text.secondary }]}>
          Lütfen uygulamayı kullanmaya başlamadan önce aşağıdaki yasal şartları dikkatlice okuyunuz.
        </Text>

        {/* Disclaimer Text Box */}
        <View style={[styles.disclaimerBox, { backgroundColor: themeColors.surface.l1_card, borderColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)" }]}>
          <View style={styles.boxTitleRow}>
            <ShieldAlert size={18} color="#EF4444" />
            <Text style={styles.boxTitle}>ÖNEMLİ YASAL UYARI</Text>
          </View>

          <Text style={[styles.disclaimerParagraph, { color: themeColors.text.secondary }]}>
            <Text style={[styles.boldText, { color: themeColors.text.primary }]}>1. Resmi Avukatlık Hizmeti Değildir:</Text> Bu uygulama, 1136 sayılı Avukatlık Kanunu kapsamında resmi bir avukatlık, hukuki danışmanlık veya dava takip hizmeti <Text style={[styles.boldText, { color: "#EF4444" }]}>SUNMAMAKTADIR</Text>.
          </Text>

          <Text style={[styles.disclaimerParagraph, { color: themeColors.text.secondary }]}>
            <Text style={[styles.boldText, { color: themeColors.text.primary }]}>2. Ön Bilgilendirme Amaçlıdır:</Text> Kira Sözleşme Mevzuat platformu tarafından üretilen tüm risk analizleri, puanlamalar, açıklamalar ve sözleşme revizyon önerileri; 6098 sayılı Türk Borçlar Kanunu ve ilgili mevzuat uyarınca yapay zeka algoritması tarafından üretilen <Text style={[styles.boldText, { color: themeColors.text.primary }]}>tamamen ön bilgilendirme ve rehberlik niteliğindedir</Text>.
          </Text>

          <Text style={[styles.disclaimerParagraph, { color: themeColors.text.secondary }]}>
            <Text style={[styles.boldText, { color: themeColors.text.primary }]}>3. Sorumluluk Sınırı:</Text> Uygulama üzerinden elde edilen bilgilere dayanılarak taraflar arasında imzalanan sözleşmelerden, alınan kararlardan, feragatlerden veya doğabilecek maddi/manevi zararlardan uygulama geliştiricileri ve platform hukuki veya cezai olarak <Text style={[styles.boldText, { color: "#EF4444" }]}>sorumlu tutulamaz</Text>.
          </Text>

          <Text style={[styles.disclaimerParagraph, { color: themeColors.text.secondary }]}>
            <Text style={[styles.boldText, { color: themeColors.text.primary }]}>4. Uzman Tavsiyesi:</Text> Resmi mahkeme süreçlerinde, ihtarname çekme işlemlerinde veya tahliye davalarında yetkili bir avukattan profesyonel hukuki destek almanız önemle tavsiye olunur.
          </Text>
        </View>

        {/* Interactive Checkbox */}
        <TouchableOpacity
          activeOpacity={0.8}
          style={[
            styles.checkboxContainer,
            { backgroundColor: isDark ? "rgba(255,255,255,0.05)" : colors.surface.inset.light, borderColor: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.06)" },
            isChecked && { borderColor: themeColors.brand.primary, backgroundColor: isDark ? "rgba(2, 132, 199, 0.15)" : "#EFF6FF" },
          ]}
          onPress={() => setIsChecked(!isChecked)}
        >
          <View style={[styles.checkbox, isChecked && { backgroundColor: themeColors.brand.primary, borderColor: themeColors.brand.primary }]}>
            {isChecked && <Check size={16} color="#FFFFFF" />}
          </View>
          <Text style={[styles.checkboxLabel, { color: themeColors.text.primary }]}>
            Yukarıdaki yasal sorumluluk reddi beyanını okudum; uygulamanın yalnızca ön bilgilendirme amaçlı olduğunu, resmi bir hukuki danışmanlık yerine geçmediğini ve tüm sorumluluğun tarafıma ait olduğunu kabul ediyorum.
          </Text>
        </TouchableOpacity>

        {/* Accept Button */}
        <TouchableOpacity
          activeOpacity={0.85}
          disabled={!isChecked}
          style={[
            styles.acceptButton,
            { backgroundColor: themeColors.brand.primary },
            !isChecked && { backgroundColor: themeColors.surface.disabled },
          ]}
          onPress={handleConfirm}
        >
          <Text style={styles.acceptButtonText}>Kabul Ediyorum ve Başla</Text>
        </TouchableOpacity>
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
    paddingBottom: spacing.scale.xxxl,
    maxWidth: 440,
    width: "100%",
    alignSelf: "center",
  },
  headerIconWrapper: {
    width: 68,
    height: 68,
    borderRadius: radius.full,
    backgroundColor: "rgba(37, 99, 235, 0.08)",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: spacing.scale.sm,
  },
  headerTitle: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.h2.sizePx,
    fontWeight: "800",
    color: colors.text.primary.light,
    textAlign: "center",
    marginBottom: spacing.scale.xxs,
  },
  headerSubtitle: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.body_s.sizePx,
    color: colors.text.secondary.light,
    textAlign: "center",
    marginBottom: spacing.scale.lg,
    lineHeight: 20,
  },
  disclaimerBox: {
    backgroundColor: colors.surface.l3_overlay.light,
    borderRadius: radius.xl,
    padding: spacing.scale.md,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.06)",
    marginBottom: spacing.scale.lg,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  boxTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: spacing.scale.sm,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.06)",
    paddingBottom: 6,
  },
  boxTitle: {
    fontFamily: typography.fontFamily.sans,
    fontSize: 12,
    fontWeight: "800",
    color: "#DC2626",
    letterSpacing: 0.5,
  },
  disclaimerParagraph: {
    fontFamily: typography.fontFamily.sans,
    fontSize: 12,
    color: colors.text.secondary.light,
    lineHeight: 18,
    marginBottom: spacing.scale.sm,
  },
  boldText: {
    fontWeight: "700",
    color: colors.text.primary.light,
  },
  checkboxContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.scale.sm,
    backgroundColor: colors.surface.inset.light,
    padding: spacing.scale.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.06)",
    marginBottom: spacing.scale.lg,
  },
  checkboxContainerActive: {
    borderColor: colors.brand.primary.light,
    backgroundColor: "#EFF6FF",
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.text.tertiary.light,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
    backgroundColor: "#FFFFFF",
  },
  checkboxChecked: {
    backgroundColor: colors.brand.primary.light,
    borderColor: colors.brand.primary.light,
  },
  checkboxLabel: {
    flex: 1,
    fontFamily: typography.fontFamily.sans,
    fontSize: 12,
    color: colors.text.primary.light,
    lineHeight: 18,
    fontWeight: "500",
  },
  acceptButton: {
    backgroundColor: colors.brand.primary.light,
    borderRadius: radius.full,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: colors.brand.primary.light,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  acceptButtonDisabled: {
    backgroundColor: colors.surface.disabled.light,
    shadowOpacity: 0,
    elevation: 0,
  },
  acceptButtonText: {
    fontFamily: typography.fontFamily.sans,
    fontSize: 15,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});
