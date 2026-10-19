// Source: frontend.yaml → screens.OnboardingScreen (14 Sayfalı Kapsamlı Rehber & Onboarding)

import React, { useState } from "react";
import {
  Dimensions,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FileCheck,
  FileSearch,
  FileText,
  HelpCircle,
  Home,
  Lightbulb,
  Lock,
  Percent,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useTheme } from "../context/ThemeContext";
import { colors } from "../tokens/colors";
import { radius } from "../tokens/radius";
import { spacing } from "../tokens/spacing";
import { typography } from "../tokens/typography";

const { width } = Dimensions.get("window");

export interface OnboardingSlide {
  id: number;
  badge: string;
  title: string;
  subtitle: string;
  Icon: any;
  iconColor: string;
  iconBg: string;
  cardTitle: string;
  cardContent: string;
  points: string[];
}

const ONBOARDING_SLIDES: OnboardingSlide[] = [
  {
    id: 1,
    badge: "HOŞ GELDİNİZ",
    title: "Kira Sözleşme Mevzuat",
    subtitle: "Yapay zeka destekli akıllı kira sözleşmesi denetim ve mevzuat platformunuza hoş geldiniz.",
    Icon: Scale,
    iconColor: colors.brand.primary.light,
    iconBg: "rgba(37, 99, 235, 0.1)",
    cardTitle: "Yasal Haklarınızı Koruyun",
    cardContent: "Türkiye'de kira uyuşmazlıklarının %80'i sözleşmedeki geçersiz veya tuzak maddelerden kaynaklanır. Bu uygulama sözleşmenizi Türk Borçlar Kanunu standartlarında denetler.",
    points: [
      "Otomatik madde madde hukuki denetim",
      "Sıfır halüsinasyon, resmi kanun dayanakları",
      "Halk dilinde net açıklamalar ve çözüm önerileri",
    ],
  },
  {
    id: 2,
    badge: "TEMEL RİSKLER",
    title: "Sözleşmelerdeki Gizli Tuzaklar",
    subtitle: "Matbu veya kırtasiye sözleşmelerine sonradan eklenen maddelerin çoğu kanunen geçersizdir.",
    Icon: ShieldAlert,
    iconColor: "#DC2626",
    iconBg: "rgba(220, 38, 38, 0.1)",
    cardTitle: "İmzalamadan Önce Denetleyin",
    cardContent: "Ev sahibinin iyi niyetli görünmesi sözleşmedeki ağır cezai şartları veya erken tahliye kısıtlamalarını ortadan kaldırmaz. Kanun emredici hükümlerle kiracıyı korur.",
    points: [
      "Fahiş cezai şartlar ve erken muacceliyet",
      "Yasal TÜFE sınırını aşan keyfi zam şartları",
      "3 ayı aşan ve şahsi hesaba alınan depozitolar",
    ],
  },
  {
    id: 3,
    badge: "NASIL ÇALIŞIR?",
    title: "4 Aşamalı Akıllı Sistem",
    subtitle: "Sözleşmenizi yükleyin, 1.5 saniye içinde tüm hukuki risk haritanızı çıkarın.",
    Icon: Zap,
    iconColor: colors.brand.accent_warm.light,
    iconBg: "rgba(217, 119, 6, 0.1)",
    cardTitle: "Hızlı ve Kusursuz Analiz",
    cardContent: "Belgeniz saf JavaScript motorumuzla cihazınızda açılır, 30+ bağımsız maddeye ayrıştırılır ve yerel RAG vektör kütüphanemizle eşleştirilir.",
    points: [
      "1. Belge Okunur (.docx, .pdf veya Metin)",
      "2. Maddeler ve bentler bağımsız ayrıştırılır",
      "3. 6098 sayılı TBK ve VUK maddeleriyle mühürlenir",
      "4. Tek birleşik batch istekle rapor üretilir",
    ],
  },
  {
    id: 4,
    badge: "HUKUKİ GÜVENCE",
    title: "6098 Sayılı Türk Borçlar Kanunu",
    subtitle: "Tüm analizler Türkiye Cumhuriyeti resmi mevzuatına ve Yargıtay emsal kararlarına dayanır.",
    Icon: BookOpen,
    iconColor: colors.brand.primary.light,
    iconBg: "rgba(37, 99, 235, 0.1)",
    cardTitle: "Kanunun Emredici Hükümleri",
    cardContent: "TBK Madde 27 uyarınca kanunun emredici kamu düzeni hükümlerine aykırı olan sözleşme şartları KESİN HÜKÜMSÜZDÜR; imzalasanız dahi yok hükmündedir.",
    points: [
      "TBK 344: Kira Artış Sınırı ve TÜFE Tavanı",
      "TBK 346: Kiracı Aleyhine Cezai Şart Yasağı",
      "TBK 342: Depozito 3 Ay ve Vadeli Hesap Kuralı",
    ],
  },
  {
    id: 5,
    badge: "KİRA ARTIŞI",
    title: "Kira Artış Sınırı (TBK 344)",
    subtitle: "Ev sahibi kafasına göre veya %100 oranında kira zammı yapamaz.",
    Icon: Percent,
    iconColor: "#D97706",
    iconBg: "rgba(217, 119, 6, 0.1)",
    cardTitle: "Yıllık TÜFE 12 Aylık Ortalama Tavanı",
    cardContent: "Kira artışı yılda yalnızca 1 kez yapılabilir ve bir önceki kira yılının TÜFE (12 aylık ortalamalar) oranını kesinlikle aşamaz. Fazlası yasal olarak talep edilemez.",
    points: [
      "Keyfi 'Ev sahibinin takdiri' maddesi geçersizdir",
      "TÜFE üzeri zam talebine karşı kiracının tahliyesi istenemez",
      "5 yıl dolmadan emsal rayiç bedel davası açılamaz",
    ],
  },
  {
    id: "6",
    badge: "CEZAİ ŞART",
    title: "Cezai Şart Yasağı (TBK 346)",
    subtitle: "Konut kiralarında kiracıya ceza koşulu ve peşin muacceliyet yüklenemez.",
    Icon: ShieldCheck,
    iconColor: "#16A34A",
    iconBg: "rgba(22, 163, 74, 0.1)",
    cardTitle: "500.000 TL Şartları Hükümsüzdür",
    cardContent: "Sözleşmede 'Kiracı erken çıkarsa 500.000 TL öder' veya '1 ay gecikirse kalan tüm yılın kiralarını peşin öder' yazsa bile hakim bu maddeleri doğrudan iptal eder.",
    points: [
      "Kiracı aleyhine cezai şart hükümleri kesin hükümsüzdür",
      "Muacceliyet (kalan ayları peşin isteme) yasağı vardır",
      "Kiracı yalnızca kira bedeli ve olağan yan giderlerden sorumludur",
    ],
  } as any,
  {
    id: 7,
    badge: "DEPOZİTO",
    title: "Depozito 3 Ay Sınırı (TBK 342)",
    subtitle: "Depozito en fazla 3 aylık kira olabilir ve şahsi hesapta tutulamaz.",
    Icon: Lock,
    iconColor: colors.brand.primary.light,
    iconBg: "rgba(37, 99, 235, 0.1)",
    cardTitle: "Vadeli Banka Bloke Hesabı",
    cardContent: "Kanun gereği depozito parası vadeli bir tasarruf hesabına yatırılmalı, kiracının onayı veya kesinleşmiş icra takibi olmadan ev sahibi tarafından çekilememelidir.",
    points: [
      "3 ayı aşan depozito talepleri yasalara aykırıdır",
      "Şahsi kanaate göre keyfi kesinti yapılamaz",
      "Sözleşme sonunda hasarsız teslim tutanağıyla iade edilir",
    ],
  },
  {
    id: 8,
    badge: "TAHLİYE TAAHHÜDÜ",
    title: "Tahliye Taahhütnamesi Hilesi (TBK 352)",
    subtitle: "Sözleşmeyle aynı gün imzalatılan tahliye taahhütleri geçersizdir.",
    Icon: FileText,
    iconColor: "#DC2626",
    iconBg: "rgba(220, 38, 38, 0.1)",
    cardTitle: "Yargıtay HGK Emsal Kararı",
    cardContent: "Evi kiralarken veya sözleşmeyle aynı anda kiracının barınma baskısı altında imzaladığı tahliye taahhütleri serbest iradeyi yansıtmadığı için Yargıtayca geçersiz sayılır.",
    points: [
      "Taahhüdün anahtar tesliminden sonraki bir tarihte verilmesi şarttır",
      "Tarihsiz imzalatılan taahhütlere karşı yasal itiraz hakkı vardır",
      "Kira sözleşmesinin içine gömülen tahliye maddeleri hükümsüzdür",
    ],
  },
  {
    id: 9,
    badge: "ONARIM & MASRAFLAR",
    title: "Kombi, Çatı ve Esaslı Onarımlar (TBK 301)",
    subtitle: "Binanın ana yapısına ve demirbaşlarına ait masraflar ev sahibine aittir.",
    Icon: Home,
    iconColor: colors.brand.accent_warm.light,
    iconBg: "rgba(217, 119, 6, 0.1)",
    cardTitle: "Esaslı Onarım Ev Sahibinin Borcudur",
    cardContent: "Kombi arızası, çatı akması, asansör yenileme ve dış cephe mantolama mülk sahibinin sorumluluğundadır. Kiracı yalnızca ampul, conta ve olağan temizlikten sorumludur.",
    points: [
      "Ev sahibi yapmazsa kiracı yaptırıp kiradan mahsup edebilir",
      "Bina mantolama ve asansör demirbaş aidatı ev sahibinindir",
      "Olağan yıpranma sebebiyle kiracıdan boya parası kesilemez",
    ],
  },
  {
    id: 10,
    badge: "MEVZUAT ERİŞİMİ",
    title: "Tıklanabilir Kanun Maddeleri",
    subtitle: "Her analiz kartındaki kanun atfına dokunarak resmi kanun metnine ulaşın.",
    Icon: BookOpen,
    iconColor: colors.brand.primary.light,
    iconBg: "rgba(37, 99, 235, 0.1)",
    cardTitle: "Şeffaf ve Doğrulanabilir Hukuk",
    cardContent: "Her risk kartında yer alan '⚖️ Kanundaki Karşılığı' alanına tıklayarak resmi gerekçeyi okuyabilir ve tek dokunuşla Mevzuat.gov.tr'de kanunun orijinal maddesine gidebilirsiniz.",
    points: [
      "Mevzuat.gov.tr doğrudan bağlantıları",
      "Madde fıkraları ve resmi gerekçeler",
      "Yargıtay Hukuk Genel Kurulu içtihat notları",
    ],
  },
  {
    id: 11,
    badge: "RAPORLAMA",
    title: "Biçimlendirilmiş PDF / HTML Rapor",
    subtitle: "Tek dokunuşla A4 formatında profesyonel hukuk denetim raporu üretin.",
    Icon: FileCheck,
    iconColor: "#16A34A",
    iconBg: "rgba(22, 163, 74, 0.1)",
    cardTitle: "İndirin, Saklayın veya Paylaşın",
    cardContent: "Oluşturulan rapor tüm maddelerin renkli risk etiketlerini, kanun karşılıklarını ve önerilen düzeltme metinlerini içerir. WhatsApp, Drive veya İndirilenler klasörünüze aktarabilirsiniz.",
    points: [
      "Renkli risk rozetleri ve dinamik genel skor (0-100)",
      "Önerilen sözleşme revizyon maddeleri",
      "Cihaz hafızasına anında kayıt ve yerel paylaşım",
    ],
  },
  {
    id: 12,
    badge: "GİZLİLİK & KVKK",
    title: "%100 Veri Gizliliği ve Güvenlik",
    subtitle: "Kimlik ve kişisel bilgileriniz asla harici sunuculara veya yapay zekaya gitmez.",
    Icon: Lock,
    iconColor: "#059669",
    iconBg: "rgba(5, 150, 105, 0.1)",
    cardTitle: "Cihaz İçi Otomatik Maskeleme",
    cardContent: "T.C. Kimlik No, İsim, IBAN ve Telefon numaraları analizden önce otomatik olarak sansürlenir. Çevrimdışı modda ise hiçbir veri telefonunuzdan dışarı çıkmaz.",
    points: [
      "Merkezi veri tabanı depolaması yoktur",
      "Otomatik KVKK / GDPR PII filtreleme motoru",
      "Sıfır üçüncü taraf takip kodu veya analitik",
    ],
  },
  {
    id: 13,
    badge: "BİLGİ BANKASI",
    title: "Mevzuat & 20+ Rehber İpucu",
    subtitle: "Uygulamadaki alt menüden dilediğiniz an tüm kanun ve tüyolara ulaşın.",
    Icon: Lightbulb,
    iconColor: colors.brand.accent_warm.light,
    iconBg: "rgba(217, 119, 6, 0.1)",
    cardTitle: "Sürekli Elinizin Altındaki Rehber",
    cardContent: "Mevzuat sekmesinde tüm kanunları arayabilir; 'Biliyor muydunuz?' sekmesinde 20 farklı kategoride pratik haklarınızı ve emsal kararları inceleyebilirsiniz.",
    points: [
      "Mevzuat arama ve madde filtreleme",
      "20 ayrı zengin kiracı ve ev sahibi rehberi",
      "Ana sayfadaki '?' butonundan bu tura tekrar erişim",
    ],
  },
  {
    id: 14,
    badge: "HAZIRSINIZ!",
    title: "Sözleşmenizi Tarayın!",
    subtitle: "Artık kira sözleşmenizi güvenle inceleyebilir ve haklarınızı savunabilirsiniz.",
    Icon: Sparkles,
    iconColor: colors.brand.primary.light,
    iconBg: "rgba(37, 99, 235, 0.1)",
    cardTitle: "Hemen Başlayın",
    cardContent: "Sözleşmenizi Word (.docx), PDF formatında yükleyin veya metnini kopyalayıp yapıştırın. Yapay zeka asistanınız hazır!",
    points: [
      "Sözleşme Tara sekmesinden belgenizi seçin",
      "Risk skorunuzu ve madde analizlerini görün",
      "İstediğiniz zaman '?' ikonuna basarak bu rehberi açın",
    ],
  },
];

export const OnboardingScreen: React.FC<{ onFinish: () => void }> = ({ onFinish }) => {
  const { isDark, themeColors } = useTheme();
  const insets = useSafeAreaInsets();
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleNext = async () => {
    if (currentIndex < ONBOARDING_SLIDES.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      await AsyncStorage.setItem("hasSeenOnboarding", "true");
      onFinish();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleSkip = async () => {
    await AsyncStorage.setItem("hasSeenOnboarding", "true");
    onFinish();
  };

  const slide = ONBOARDING_SLIDES[currentIndex];

  return (
    <View style={[styles.safeArea, { backgroundColor: themeColors.surface.l0_base, paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 16) }]}>
      {/* Top Header */}
      <View style={styles.topHeader}>
        <View style={[styles.stepCounterBadge, { backgroundColor: isDark ? "rgba(255,255,255,0.08)" : colors.surface.inset.light }]}>
          <Text style={[styles.stepCounterText, { color: themeColors.brand.primary }]}>
            {currentIndex + 1} / {ONBOARDING_SLIDES.length}
          </Text>
        </View>

        <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
          <Text style={[styles.skipButtonText, { color: themeColors.text.secondary }]}>Atla</Text>
        </TouchableOpacity>
      </View>

      {/* Progress Dots Bar */}
      <View style={styles.progressBarContainer}>
        {ONBOARDING_SLIDES.map((_, i) => (
          <View
            key={i}
            style={[
              styles.progressDot,
              { backgroundColor: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)" },
              i === currentIndex && { backgroundColor: themeColors.brand.primary },
              i < currentIndex && { backgroundColor: themeColors.brand.primary, opacity: 0.5 },
            ]}
          />
        ))}
      </View>

      {/* Slide Content */}
      <View style={styles.slideContainer}>
        {/* Icon & Badge */}
        <View style={[styles.iconWrapper, { backgroundColor: isDark ? "rgba(2, 132, 199, 0.2)" : slide.iconBg }]}>
          <slide.Icon size={36} color={slide.iconColor} />
        </View>

        <View style={[styles.badgePill, { backgroundColor: isDark ? "rgba(2, 132, 199, 0.2)" : "rgba(37, 99, 235, 0.08)" }]}>
          <Text style={[styles.badgePillText, { color: themeColors.brand.primary }]}>{slide.badge}</Text>
        </View>

        <Text style={[styles.slideTitle, { color: themeColors.text.primary }]}>{slide.title}</Text>
        <Text style={[styles.slideSubtitle, { color: themeColors.text.secondary }]}>{slide.subtitle}</Text>

        {/* Detailed Explanation Card */}
        <View style={[styles.infoCard, { backgroundColor: themeColors.surface.l1_card, borderColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)" }]}>
          <Text style={[styles.infoCardTitle, { color: themeColors.brand.primary }]}>{slide.cardTitle}</Text>
          <Text style={[styles.infoCardContent, { color: themeColors.text.secondary }]}>{slide.cardContent}</Text>

          <View style={styles.pointsList}>
            {slide.points.map((pt, idx) => (
              <View key={idx} style={styles.pointRow}>
                <CheckCircle2 size={15} color={themeColors.risk.safe.base} />
                <Text style={[styles.pointText, { color: themeColors.text.primary }]}>{pt}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      {/* Bottom Navigation Buttons */}
      <View style={[styles.bottomNav, { backgroundColor: themeColors.surface.l3_overlay, borderTopColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)" }]}>
        {currentIndex > 0 ? (
          <TouchableOpacity style={[styles.prevButton, { backgroundColor: isDark ? "rgba(255,255,255,0.08)" : colors.surface.inset.light }]} onPress={handlePrev}>
            <ArrowLeft size={18} color={themeColors.text.secondary} />
            <Text style={[styles.prevButtonText, { color: themeColors.text.secondary }]}>Önceki</Text>
          </TouchableOpacity>
        ) : (
          <View style={{ width: 80 }} />
        )}

        <TouchableOpacity style={[styles.nextButton, { backgroundColor: themeColors.brand.primary }]} onPress={handleNext}>
          <Text style={styles.nextButtonText}>
            {currentIndex === ONBOARDING_SLIDES.length - 1 ? "Başla" : "Sonraki"}
          </Text>
          <ArrowRight size={18} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.surface.l0_base.light,
    paddingTop: 0,
  },
  topHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.scale.lg,
    paddingVertical: spacing.scale.sm,
  },
  stepCounterBadge: {
    backgroundColor: colors.surface.inset.light,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: radius.full,
  },
  stepCounterText: {
    fontFamily: typography.fontFamily.sans,
    fontSize: 12,
    fontWeight: "700",
    color: colors.brand.primary.light,
  },
  skipButton: {
    padding: spacing.scale.xs,
  },
  skipButtonText: {
    fontFamily: typography.fontFamily.sans,
    fontSize: 14,
    fontWeight: "600",
    color: colors.text.secondary.light,
  },
  progressBarContainer: {
    flexDirection: "row",
    paddingHorizontal: spacing.scale.lg,
    gap: 4,
    marginVertical: spacing.scale.xs,
  },
  progressDot: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: "rgba(0,0,0,0.08)",
  },
  progressDotPassed: {
    backgroundColor: colors.brand.primary.light,
    opacity: 0.5,
  },
  progressDotActive: {
    backgroundColor: colors.brand.primary.light,
    height: 4,
  },
  slideContainer: {
    flex: 1,
    paddingHorizontal: spacing.scale.lg,
    paddingTop: spacing.scale.md,
    alignItems: "center",
    justifyContent: "center",
  },
  iconWrapper: {
    width: 72,
    height: 72,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.scale.sm,
  },
  badgePill: {
    backgroundColor: "rgba(37, 99, 235, 0.08)",
    paddingVertical: 3,
    paddingHorizontal: 10,
    borderRadius: radius.full,
    marginBottom: spacing.scale.xs,
  },
  badgePillText: {
    fontFamily: typography.fontFamily.sans,
    fontSize: 10,
    fontWeight: "800",
    color: colors.brand.primary.light,
    letterSpacing: 0.5,
  },
  slideTitle: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.h2.sizePx,
    fontWeight: "800",
    color: colors.text.primary.light,
    textAlign: "center",
    marginBottom: 4,
  },
  slideSubtitle: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.body_s.sizePx,
    color: colors.text.secondary.light,
    textAlign: "center",
    marginBottom: spacing.scale.md,
    lineHeight: 20,
    paddingHorizontal: spacing.scale.sm,
  },
  infoCard: {
    backgroundColor: colors.surface.l3_overlay.light,
    borderRadius: radius.xl,
    padding: spacing.scale.md,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.06)",
    width: "100%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  infoCardTitle: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.body_m.sizePx,
    fontWeight: "700",
    color: colors.brand.primary.light,
    marginBottom: 4,
  },
  infoCardContent: {
    fontFamily: typography.fontFamily.sans,
    fontSize: 12,
    color: colors.text.secondary.light,
    lineHeight: 18,
    marginBottom: spacing.scale.sm,
  },
  pointsList: {
    gap: 6,
  },
  pointRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  pointText: {
    fontFamily: typography.fontFamily.sans,
    fontSize: 11,
    color: colors.text.primary.light,
    fontWeight: "500",
    flex: 1,
  },
  bottomNav: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.scale.lg,
    paddingVertical: spacing.scale.md,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.06)",
    backgroundColor: colors.surface.l3_overlay.light,
  },
  prevButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: radius.md,
    backgroundColor: colors.surface.inset.light,
  },
  prevButtonText: {
    fontFamily: typography.fontFamily.sans,
    fontSize: 13,
    fontWeight: "600",
    color: colors.text.secondary.light,
  },
  nextButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: radius.full,
    backgroundColor: colors.brand.primary.light,
    shadowColor: colors.brand.primary.light,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  nextButtonText: {
    fontFamily: typography.fontFamily.sans,
    fontSize: 14,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});
