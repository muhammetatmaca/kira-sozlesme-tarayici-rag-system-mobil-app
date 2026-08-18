// Source: frontend.yaml → edge_cases.premium_paywall

import { colors } from "../tokens/colors";
import { radius } from "../tokens/radius";
import { spacing } from "../tokens/spacing";
import { typography } from "../tokens/typography";

export const premiumPaywallConfig = {
  // Ref: edge_cases.premium_paywall
  trigger: "Tap on PRO feature without subscription",
  bottomSheet: {
    illustration: { height: 160, marginBottom: spacing.scale.lg },
    title: {
      text: "KiraAI PRO ile Tam Koruma",
      fontFamily: typography.fontFamily.sans,
      fontSize: typography.scale.h1.sizePx,
      textAlign: "center" as const,
      marginBottom: spacing.scale.sm,
      color: colors.text.primary.light,
    },
    benefitsList: [
      { id: "1", text: "Sınırsız sözleşme analizi ve hukuki madde denetimi" },
      { id: "2", text: "TBK & Yargıtay emsal kararlarıyla detaylı karşılaştırma" },
      { id: "3", text: "Avukata doğrudan soru sorma ve hukuki görüş desteği" },
      { id: "4", text: "Resmi PDF analiz raporu indirme ve paylaşma" },
    ],
    pricingCards: [
      {
        id: "monthly",
        planName: "AYLIK",
        price: "₺199",
        period: "/ay",
        isPopular: false,
      },
      {
        id: "yearly",
        planName: "YILLIK",
        price: "₺1.490",
        period: "/yıl (%40 İndirimli)",
        isPopular: true,
      },
    ],
    cta: {
      label: "Premium'a Geç",
      variant: "primary" as const,
      size: "lg" as const,
      fullWidth: true,
    },
    restorePurchase: {
      label: "Satın Alımları Geri Yükle",
      fontFamily: typography.fontFamily.sans,
      fontSize: typography.scale.caption.sizePx,
      color: colors.text.tertiary.light,
      textAlign: "center" as const,
      marginTop: spacing.scale.md,
      textDecorationLine: "underline" as const,
    },
  },
};
