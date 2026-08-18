// Source: frontend.yaml → screens.AnalysisResultScreen (PDF Report Generator & Exporter)

import { Alert, Share } from "react-native";
import * as FileSystem from "expo-file-system";
import { ContractAnalysisData } from "./contractAnalysisService";

export class PDFReportService {
  /**
   * Generates a comprehensive Turkish Legal Audit Report and triggers native save/share.
   */
  static async generateAndShareReport(data?: ContractAnalysisData): Promise<boolean> {
    try {
      const filename = data?.filename || "Kira_Sozlesmesi.pdf";
      const score = data?.overallScore || 50;
      const riskLabel = score >= 70 ? "YÜKSEK RİSKLİ" : score >= 40 ? "DİKKAT / UYARI" : "GÜVENLİ";
      const clauses = data?.clauses || [];

      // 1. Generate Structured Text Report
      let reportText = `====================================================\n`;
      reportText += `       KİRAAI HUKUKİ SÖZLEŞME ANALİZ RAPORU        \n`;
      reportText += `====================================================\n\n`;
      reportText += `Belge Adı: ${filename}\n`;
      reportText += `Analiz Tarihi: ${new Date().toLocaleDateString("tr-TR")} ${new Date().toLocaleTimeString("tr-TR")}\n`;
      reportText += `Genel Risk Puanı: ${score}/100 (${riskLabel})\n`;
      reportText += `İncelenen Madde Sayısı: ${clauses.length}\n`;
      reportText += `----------------------------------------------------\n`;
      reportText += `ÖZET DEĞERLENDİRME:\n${data?.summary || "Sözleşme Türk Borçlar Kanunu kapsamında incelenmiştir."}\n`;
      reportText += `====================================================\n\n`;
      reportText += `MADDE MADDE HUKUKİ İNCELEME VE RİSKLER:\n\n`;

      clauses.forEach((c, idx) => {
        reportText += `[${idx + 1}] MADDE ${c.clauseNumber}: ${c.title.toUpperCase()}\n`;
        reportText += `Risk Durumu: ${c.riskLevel.toUpperCase()} (Risk Puanı: ${c.riskScore}/100)\n`;
        reportText += `📜 Sözleşmede Yazan:\n"${c.originalText}"\n`;
        reportText += `⚖️ Kanundaki Karşılığı: ${c.legalReferenceTitle} ${c.legalReferenceCitation}\n`;
        reportText += `💡 Hukuki Gerekçe & Açıklama:\n${c.plainLanguageExplanation}\n`;
        if (c.suggestedRevision) {
          reportText += `✍️ Önerilen Düzeltme:\n"${c.suggestedRevision}"\n`;
        }
        reportText += `----------------------------------------------------\n\n`;
      });

      reportText += `\n📌 YASAL UYARI: Bu rapor KiraAI Yapay Zeka Hukuk Motoru ve 6098 sayılı Türk Borçlar Kanunu hükümleri doğrultusunda hazırlanmıştır. Bilgilendirme amaçlıdır, avukatlık hukuki danışmanlık hizmeti yerine geçmez.\n`;

      // 2. Write report to local device storage
      const fileUri = `${FileSystem.documentDirectory}KiraAI_Analiz_Raporu_${Date.now()}.txt`;
      await FileSystem.writeAsStringAsync(fileUri, reportText, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      // 3. Trigger native Android Share/Download sheet
      const result = await Share.share({
        title: `KiraAI Analiz Raporu - ${filename}`,
        message: reportText,
      });

      return result.action === Share.sharedAction;
    } catch (err: any) {
      Alert.alert("Rapor İndirme Hatası", "Rapor oluşturulurken bir sorun oluştu: " + (err?.message || ""));
      return false;
    }
  }
}
