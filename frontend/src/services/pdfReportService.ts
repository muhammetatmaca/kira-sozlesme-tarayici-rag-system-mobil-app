// Source: frontend.yaml → screens.AnalysisResultScreen (PDF & HTML Report Generator & Exporter)

import { Alert, Share } from "react-native";
import * as FileSystem from "expo-file-system";
import { ContractAnalysisData } from "./contractAnalysisService";

export class PDFReportService {
  /**
   * Generates a comprehensive Turkish Legal Audit Report as formatted HTML/PDF and text,
   * saves it to local device storage, and opens the native save/share sheet.
   */
  static async generateAndShareReport(data?: ContractAnalysisData): Promise<boolean> {
    try {
      const filename = data?.filename || "Kira_Sozlesmesi";
      const cleanFilename = filename.replace(/\.[^/.]+$/, "");
      const score = data?.overallScore || 50;
      const riskLabel = score >= 70 ? "YÜKSEK RİSKLİ" : score >= 40 ? "DİKKAT / UYARI" : "GÜVENLİ";
      const riskColor = score >= 70 ? "#DC2626" : score >= 40 ? "#D97706" : "#16A34A";
      const clauses = data?.clauses || [];
      const analysisDate = `${new Date().toLocaleDateString("tr-TR")} ${new Date().toLocaleTimeString("tr-TR")}`;

      // 1. Generate Formatted HTML Report for printing / PDF saving
      let htmlContent = `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8">
  <title>KiraAI Hukuki Sözleşme Analiz Raporu</title>
  <style>
    @page { size: A4; margin: 20mm; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1E293B; line-height: 1.6; margin: 0; padding: 20px; background: #FFF; }
    .header { border-bottom: 3px solid #2563EB; padding-bottom: 15px; margin-bottom: 25px; }
    .title { font-size: 24px; font-weight: 800; color: #0F172A; margin: 0 0 5px 0; }
    .subtitle { font-size: 13px; color: #64748B; margin: 0; }
    .meta-box { background: #F8FAFC; border-radius: 8px; border: 1px solid #E2E8F0; padding: 15px; margin-bottom: 25px; display: flex; justify-content: space-between; align-items: center; }
    .score-badge { font-size: 20px; font-weight: 800; color: ${riskColor}; background: #FFF; border: 2px solid ${riskColor}; padding: 8px 16px; border-radius: 8px; }
    .summary-box { background: #EFF6FF; border-left: 4px solid #2563EB; padding: 15px; border-radius: 4px; margin-bottom: 30px; font-size: 14px; color: #1E3A8A; }
    .clause-card { border: 1px solid #E2E8F0; border-radius: 8px; padding: 18px; margin-bottom: 20px; page-break-inside: avoid; background: #FAFAFA; }
    .clause-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; border-bottom: 1px solid #E2E8F0; padding-bottom: 8px; }
    .clause-title { font-size: 16px; font-weight: 700; color: #0F172A; margin: 0; }
    .tag { font-size: 11px; font-weight: 700; padding: 4px 8px; border-radius: 4px; color: #FFF; }
    .tag-critical { background: #DC2626; }
    .tag-warning { background: #D97706; }
    .tag-safe { background: #16A34A; }
    .quote-box { background: #FFF; border-left: 3px solid #94A3B8; padding: 10px 14px; margin: 10px 0; font-style: italic; color: #475569; font-size: 13px; }
    .legal-ref { font-weight: 700; color: #2563EB; font-size: 13px; margin: 6px 0; }
    .explanation { font-size: 13px; color: #334155; margin: 6px 0; }
    .revision { background: #F0FDF4; border: 1px solid #BBF7D0; color: #166534; padding: 10px; border-radius: 6px; font-size: 13px; margin-top: 10px; }
    .disclaimer { border-top: 1px solid #E2E8F0; padding-top: 15px; margin-top: 40px; font-size: 11px; color: #94A3B8; text-align: center; }
  </style>
</head>
<body>
  <div class="header">
    <h1 class="title">⚖️ KİRAAI HUKUKİ SÖZLEŞME DENETİM RAPORU</h1>
    <p class="subtitle">6098 Sayılı Türk Borçlar Kanunu Standartlarında Otomatik Mevzuat İncelemesi</p>
  </div>

  <div class="meta-box">
    <div>
      <div><strong>Belge Adı:</strong> ${filename}</div>
      <div><strong>Analiz Tarihi:</strong> ${analysisDate}</div>
      <div><strong>İncelenen Madde Sayısı:</strong> ${clauses.length}</div>
    </div>
    <div class="score-badge">
      ${score}/100 — ${riskLabel}
    </div>
  </div>

  <div class="summary-box">
    <strong>📋 ÖZET DEĞERLENDİRME:</strong><br>
    ${data?.summary || "Sözleşme Türk Borçlar Kanunu'nun konut ve çatılı işyeri kiraları hükümleri kapsamında denetlenmiştir."}
  </div>

  <h2 style="font-size: 18px; color: #0F172A; border-bottom: 2px solid #E2E8F0; padding-bottom: 6px; margin-bottom: 20px;">
    MADDE MADDE HUKUKİ İNCELEME VE RİSKLER
  </h2>
`;

      clauses.forEach((c, idx) => {
        const tagClass = c.riskLevel === "critical" ? "tag-critical" : c.riskLevel === "warning" ? "tag-warning" : "tag-safe";
        const tagText = c.riskLevel === "critical" ? "YÜKSEK RİSK" : c.riskLevel === "warning" ? "UYARI / DİKKAT" : "GÜVENLİ";

        htmlContent += `
  <div class="clause-card">
    <div class="clause-header">
      <h3 class="clause-title">[${idx + 1}] MADDE ${c.clauseNumber}: ${c.title}</h3>
      <span class="tag ${tagClass}">${tagText} (${c.riskScore}/100)</span>
    </div>
    <div class="quote-box">"${c.originalText}"</div>
    <div class="legal-ref">⚖️ Kanun Karşılığı: ${c.legalReferenceTitle} ${c.legalReferenceCitation}</div>
    <div class="explanation">💡 <strong>Hukuki Açıklama:</strong> ${c.plainLanguageExplanation}</div>
    ${c.suggestedRevision ? `<div class="revision">✍️ <strong>Önerilen Yasal Düzenleme:</strong><br>"${c.suggestedRevision}"</div>` : ""}
  </div>
`;
      });

      htmlContent += `
  <div class="disclaimer">
    📌 <strong>YASAL UYARI:</strong> Bu rapor KiraAI Yapay Zeka Hukuk Motoru tarafından 6098 sayılı Türk Borçlar Kanunu ve ilgili mevzuat uyarınca hazırlanmıştır. Bilgilendirme amaçlıdır; 1136 sayılı Avukatlık Kanunu kapsamında resmi hukuki danışmanlık hizmeti yerine geçmez.
  </div>
</body>
</html>`;

      // 2. Write HTML/PDF report to local device storage
      const reportFilename = `KiraAI_Analiz_Raporu_${cleanFilename}.html`;
      const fileUri = `${FileSystem.documentDirectory}${reportFilename}`;

      await FileSystem.writeAsStringAsync(fileUri, htmlContent, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      // 3. Generate Clean Plaintext summary for direct messaging
      let summaryText = `⚖️ KİRAAI SÖZLEŞME ANALİZ RAPORU\n`;
      summaryText += `Belge: ${filename}\n`;
      summaryText += `Genel Risk Puanı: ${score}/100 (${riskLabel})\n`;
      summaryText += `İncelenen Madde Sayısı: ${clauses.length}\n\n`;
      summaryText += `Özet: ${data?.summary || ""}\n\n`;
      summaryText += `Detaylı rapor cihazınıza kaydedildi.`;

      // 4. Trigger native Android Share Sheet with file and message
      const result = await Share.share({
        title: `KiraAI Analiz Raporu - ${filename}`,
        message: summaryText,
        url: fileUri,
      });

      return result.action === Share.sharedAction;
    } catch (err: any) {
      Alert.alert("Rapor İndirme Hatası", "Rapor oluşturulurken bir sorun oluştu: " + (err?.message || ""));
      return false;
    }
  }
}
