// Source: frontend.yaml → screens.DidYouKnowScreen (Biliyor muydunuz? & Kira Rehberi)

import React, { useState } from "react";
import {
  FlatList,
  Platform,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { AlertCircle, CheckCircle2, HelpCircle, Lightbulb, Scale, ShieldAlert } from "lucide-react-native";
import { colors } from "../tokens/colors";
import { radius } from "../tokens/radius";
import { spacing } from "../tokens/spacing";
import { typography } from "../tokens/typography";

export interface TipCardData {
  id: string;
  category: "kiraci" | "evsahibi" | "depozito" | "emsal";
  categoryLabel: string;
  title: string;
  summary: string;
  legalFact: string;
  practicalAdvice: string;
}

const TIPS_DATA: TipCardData[] = [
  {
    id: "tip-1",
    category: "kiraci",
    categoryLabel: "Kira Artış Sınırı",
    title: "Ev Sahibi Kafasına Göre Zam Yapamaz",
    summary: "Sözleşmeye 'kira artışı ev sahibinin takdirindedir' veya '%100 artış yapılır' yazılsa dahi kanunen geçersizdir.",
    legalFact: "TBK Madde 344 gereğince konut kiralarında yasal kira artış tavanı, bir önceki kira yılının TÜFE (12 aylık ortalama) değişim oranını kesinlikle geçemez.",
    practicalAdvice: "Ev sahibi yasal TÜFE sınırının üzerinde artış talep ederse, kiracı TÜFE oranında artış yaparak bankadan ödemeye devam edebilir; tahliye sebebi oluşturmaz.",
  },
  {
    id: "tip-2",
    category: "depozito",
    categoryLabel: "Depozito & Güvence",
    title: "Depozito En Fazla 3 Aylık Kira Olabilir",
    summary: "Ev sahibinin 4-5 aylık kira veya döviz cinsinden fahiş depozito talep etmesi ve bunu şahsi hesabına alması yasalara aykırıdır.",
    legalFact: "TBK Madde 342 uyarınca depozito tutarı 3 aylık kira bedelini aşamaz ve paranın vadeli bir banka hesabına (kiracının rızası olmadan çekilemeyecek şekilde) yatırılması zorunludur.",
    practicalAdvice: "Depozito öderken banka dekontuna '... Ayı Kira Güvence Bedeli (Depozito)' yazdırın ve sözleşme bitiminde hasarsız teslim tutanağı imzalayın.",
  },
  {
    id: "tip-3",
    category: "emsal",
    categoryLabel: "Tahliye Taahhütnamesi",
    title: "Sözleşmeyle Aynı Gün İmzalanan Tahliye Taahhüdü Geçersizdir",
    summary: "Evi kiralarken kira sözleşmesinin altına veya aynı gün tarihli ayrı bir kağıda imzalattırılan tahliye taahhütleri geçersizdir.",
    legalFact: "Yargıtay Hukuk Genel Kurulu yerleşik içtihatlarına göre, kira sözleşmesi kurulurken kiracının barınma ihtiyacı baskısı altında verdiği tahliye taahhütleri serbest iradeyi yansıtmaz.",
    practicalAdvice: "Geçerli bir tahliye taahhüdünün anahtar tesliminden ve eve yerleşildikten sonraki makul bir tarihte düzenlenmiş olması şarttır.",
  },
  {
    id: "tip-4",
    category: "kiraci",
    categoryLabel: "Cezai Şart Yasağı",
    title: "500.000 TL Cezai Şart veya Kalan Ayları Ödeme Şartı Yok Hükmündedir",
    summary: "Sözleşmeye 'Kiracı erken çıkarsa 500.000 TL öder' veya 'Kalan tüm yılın kiralarını peşin öder' yazılsa dahi kanunen hükümsüzdür.",
    legalFact: "TBK Madde 346 gereğince konut kiralarında kiracı aleyhine cezai şart veya gecikme halinde sonraki kiraların muaccel olacağına dair anlaşmalar KESİN HÜKÜMSÜZDÜR.",
    practicalAdvice: "Kiracı erken tahliye etmek isterse, evin yeniden benzer koşullarda kiraya verilebileceği makul süre (genellikle 2-3 ay) tazminatını karşılayarak anahtarı teslim edebilir.",
  },
  {
    id: "tip-5",
    category: "evsahibi",
    categoryLabel: "Onarım & Masraflar",
    title: "Kombi, Çatı ve Dış Cephe Masrafı Ev Sahibine Aittir",
    summary: "Sözleşmeye 'Binadaki tüm tadilat ve arızalar kiracıya aittir' yazılsa bile ana yapı arızaları ev sahibinin borcudur.",
    legalFact: "TBK Madde 301 ve 317 uyarınca kiraya veren, mülkü kullanıma elverişli durumda teslim etmek ve korumakla yükümlüdür. Kiracı yalnızca ampul, conta, boya gibi olağan temizlik masraflarından sorumludur.",
    practicalAdvice: "Kombi bozulduğunda veya çatı aktığında durumu derhal ev sahibine yazılı (WhatsApp/İhtar) bildirin. Yaptırmazsa masrafı yapıp kiradan mahsup etme hakkınız doğar.",
  },
  {
    id: "tip-6",
    category: "kiraci",
    categoryLabel: "Vergi & Dekont",
    title: "Elden Nakit Kira Ödemek ve Makbuz İstememek Ceza Sebebidir",
    summary: "500 TL üzerindeki tüm konut kiralarının banka veya PTT üzerinden ödenmesi ve belgelenmesi yasal zorunluluktur.",
    legalFact: "Vergi Usul Kanunu 268 numaralı Genel Tebliği uyarınca elden yapılan ödemelerde hem kiracıya hem de kiraya verene usulsüzlük cezası kesilir.",
    practicalAdvice: "Her ay kiranızı mutlaka bankadan '2026 ... Ayı Kira Bedeli' açıklamasıyla ev sahibinin kendi adına olan IBAN hesabına yatırın.",
  },
  {
    id: "tip-7",
    category: "emsal",
    categoryLabel: "Dava Hakkı",
    title: "Dava Açma Hakkından Önceden Feragat Edilemez",
    summary: "Sözleşmedeki 'Kiracı ev sahibi aleyhine dava açamaz, ev sahibinin beyanı esastır' maddesi Anayasa'ya aykırıdır ve baştan itibaren yok hükmündedir.",
    legalFact: "Anayasa Madde 36 uyarınca hak arama hürriyeti ve mahkemeye erişim hakkı temel insan hakkıdır, sözleşmeyle kaldırılamaz.",
    practicalAdvice: "Böyle maddeler imzalanmış olsa dahi mahkemede hiçbir geçerliliği yoktur, kiracı tüm yasal haklarını sonuna kadar kullanabilir.",
  }
];

export const DidYouKnowScreen: React.FC = () => {
  const [selectedFilter, setSelectedFilter] = useState<string>("all");

  const filterCategories = [
    { id: "all", label: "Tüm İpuçları" },
    { id: "kiraci", label: "Kiracı Hakları" },
    { id: "depozito", label: "Depozito" },
    { id: "evsahibi", label: "Masraf & Onarım" },
    { id: "emsal", label: "Emsal Kararlar" },
  ];

  const filteredTips = TIPS_DATA.filter((tip) => {
    if (selectedFilter === "all") return true;
    return tip.category === selectedFilter;
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Lightbulb size={24} color={colors.brand.accent_warm.light} />
          <Text style={styles.headerTitle}>Biliyor muydunuz? & Kira Rehberi</Text>
        </View>
        <Text style={styles.headerSubtitle}>
          Kira sözleşmelerinde haklarınızı koruyacak pratik hukuki tüyolar ve Yargıtay emsal kararları.
        </Text>

        {/* Filter Pills */}
        <View style={styles.filterPillsRow}>
          {filterCategories.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={[
                styles.filterPill,
                selectedFilter === cat.id && styles.filterPillActive,
              ]}
              onPress={() => setSelectedFilter(cat.id)}
            >
              <Text
                style={[
                  styles.filterPillText,
                  selectedFilter === cat.id && styles.filterPillTextActive,
                ]}
              >
                {cat.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Tip List */}
      <FlatList
        data={filteredTips}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View style={styles.tipCard}>
            <View style={styles.cardTopRow}>
              <View style={styles.categoryBadge}>
                <Scale size={13} color={colors.brand.primary.light} />
                <Text style={styles.categoryBadgeText}>{item.categoryLabel}</Text>
              </View>
            </View>

            <Text style={styles.tipTitle}>{item.title}</Text>
            <Text style={styles.tipSummary}>{item.summary}</Text>

            {/* Legal Fact Box */}
            <View style={styles.legalBox}>
              <View style={styles.boxTitleRow}>
                <ShieldAlert size={14} color={colors.brand.primary.light} />
                <Text style={styles.boxTitle}>Yasal Durum (Kanun Ne Diyor?):</Text>
              </View>
              <Text style={styles.legalBoxText}>{item.legalFact}</Text>
            </View>

            {/* Practical Advice Box */}
            <View style={styles.adviceBox}>
              <View style={styles.boxTitleRow}>
                <CheckCircle2 size={14} color={colors.risk.safe.base.light} />
                <Text style={styles.adviceTitle}>Pratik Tavsiye & Ne Yapmalı?:</Text>
              </View>
              <Text style={styles.adviceBoxText}>{item.practicalAdvice}</Text>
            </View>
          </View>
        )}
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
  filterPillsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  filterPill: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: radius.full,
    backgroundColor: colors.surface.inset.light,
  },
  filterPillActive: {
    backgroundColor: colors.brand.primary.light,
  },
  filterPillText: {
    fontFamily: typography.fontFamily.sans,
    fontSize: 12,
    fontWeight: "600",
    color: colors.text.secondary.light,
  },
  filterPillTextActive: {
    color: "#FFFFFF",
  },
  listContainer: {
    padding: spacing.scale.lg,
    gap: spacing.scale.lg,
    paddingBottom: 100,
  },
  tipCard: {
    backgroundColor: colors.surface.l3_overlay.light,
    borderRadius: radius.lg,
    padding: spacing.scale.lg,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.06)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  cardTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: spacing.scale.xs,
  },
  categoryBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(37, 99, 235, 0.08)",
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: radius.full,
  },
  categoryBadgeText: {
    fontFamily: typography.fontFamily.sans,
    fontSize: 11,
    fontWeight: "700",
    color: colors.brand.primary.light,
  },
  tipTitle: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.body_l.sizePx,
    fontWeight: "700",
    color: colors.text.primary.light,
    marginBottom: spacing.scale.xs,
  },
  tipSummary: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.body_s.sizePx,
    color: colors.text.secondary.light,
    lineHeight: typography.scale.body_s.sizePx * 1.5,
    marginBottom: spacing.scale.md,
  },
  legalBox: {
    backgroundColor: "#F8FAFC",
    borderRadius: radius.md,
    padding: spacing.scale.sm,
    borderLeftWidth: 3,
    borderLeftColor: colors.brand.primary.light,
    marginBottom: spacing.scale.sm,
  },
  adviceBox: {
    backgroundColor: "#F0FDF4",
    borderRadius: radius.md,
    padding: spacing.scale.sm,
    borderLeftWidth: 3,
    borderLeftColor: colors.risk.safe.base.light,
  },
  boxTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  boxTitle: {
    fontFamily: typography.fontFamily.sans,
    fontSize: 12,
    fontWeight: "700",
    color: colors.brand.primary.light,
  },
  adviceTitle: {
    fontFamily: typography.fontFamily.sans,
    fontSize: 12,
    fontWeight: "700",
    color: colors.risk.safe.base.light,
  },
  legalBoxText: {
    fontFamily: typography.fontFamily.sans,
    fontSize: 12,
    color: colors.text.secondary.light,
    lineHeight: 18,
  },
  adviceBoxText: {
    fontFamily: typography.fontFamily.sans,
    fontSize: 12,
    color: "#166534",
    lineHeight: 18,
  },
});
