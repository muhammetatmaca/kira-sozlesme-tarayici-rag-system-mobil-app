// Source: frontend.yaml → services.PDFReportService (Native High-Quality PDF Exporter & Downloader)

import { Alert } from "react-native";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { ContractAnalysisData } from "./contractAnalysisService";

export class PDFReportService {
  /**
   * Generates a comprehensive Turkish Legal Audit Report as a real A4 PDF file using expo-print
   * and opens the native PDF download / share sheet with expo-sharing.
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

      // 1. Generate High-Quality Print-Ready A4 HTML Template
      let htmlContent = `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8">
  <title>Kira Sözleşmesi Hukuki Denetim Raporu</title>
  <style>
    @page { size: A4; margin: 15mm; }
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      color: #1E293B;
      line-height: 1.6;
      margin: 0;
      padding: 0;
      background: #FFF;
      font-size: 13px;
    }
    .header {
      border-bottom: 3px solid #2563EB;
      padding-bottom: 12px;
      margin-bottom: 20px;
    }
    .brand-tag {
      font-size: 11px;
      font-weight: 800;
      color: #2563EB;
      letter-spacing: 0.5px;
      margin-bottom: 4px;
    }
    .title {
      font-size: 22px;
      font-weight: 800;
      color: #0F172A;
      margin: 0 0 4px 0;
    }
    .subtitle {
      font-size: 12px;
      color: #64748B;
      margin: 0;
    }
    .meta-box {
      background: #F8FAFC;
      border-radius: 8px;
      border: 1px solid #E2E8F0;
      padding: 14px 18px;
      margin-bottom: 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .meta-details {
      font-size: 12px;
      line-height: 1.8;
    }
    .score-badge {
      font-size: 18px;
      font-weight: 800;
      color: ${riskColor};
      background: #FFF;
      border: 2px solid ${riskColor};
      padding: 8px 14px;
      border-radius: 8px;
      text-align: center;
    }
    .summary-box {
      background: #EFF6FF;
      border-left: 4px solid #2563EB;
      padding: 12px 16px;
      border-radius: 4px;
      margin-bottom: 24px;
      font-size: 12px;
      color: #1E3A8A;
      line-height: 1.6;
    }
    .section-heading {
      font-size: 15px;
      font-weight: 700;
      color: #0F172A;
      border-bottom: 2px solid #E2E8F0;
      padding-bottom: 6px;
      margin-bottom: 16px;
    }
    .clause-card {
      border: 1px solid #E2E8F0;
      border-radius: 8px;
      padding: 14px;
      margin-bottom: 16px;
      page-break-inside: avoid;
      background: #FAFAFA;
    }
    .clause-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
      border-bottom: 1px solid #E2E8F0;
      padding-bottom: 6px;
    }
    .clause-title {
      font-size: 14px;
      font-weight: 700;
      color: #0F172A;
      margin: 0;
    }
    .tag {
      font-size: 10px;
      font-weight: 700;
      padding: 3px 8px;
      border-radius: 4px;
      color: #FFF;
    }
    .tag-critical { background: #DC2626; }
    .tag-warning { background: #D97706; }
    .tag-safe { background: #16A34A; }
    .quote-box {
      background: #FFF;
      border-left: 3px solid #94A3B8;
      padding: 8px 12px;
      margin: 8px 0;
      font-style: italic;
      color: #475569;
      font-size: 12px;
      border-radius: 2px;
    }
    .legal-ref {
      font-weight: 700;
      color: #2563EB;
      font-size: 12px;
      margin: 6px 0;
    }
    .explanation {
      font-size: 12px;
      color: #334155;
      margin: 6px 0;
    }
    .revision {
      background: #F0FDF4;
      border: 1px solid #BBF7D0;
      color: #166534;
      padding: 8px 12px;
      border-radius: 6px;
      font-size: 12px;
      margin-top: 8px;
    }
    .disclaimer {
      border-top: 1px solid #E2E8F0;
      padding-top: 12px;
      margin-top: 30px;
      font-size: 10px;
      color: #94A3B8;
      text-align: center;
      line-height: 1.5;
    }
  </style>
</head>
<body>
  <div class="header">
    <div class="brand-tag">KİRA SÖZLEŞME MEVZUAT & VIRELONSOFT</div>
    <h1 class="title">⚖️ HUKUKİ SÖZLEŞME DENETİM RAPORU</h1>
    <p class="subtitle">6098 Sayılı Türk Borçlar Kanunu Standartlarında Otomatik Mevzuat İncelemesi</p>
  </div>

  <div class="meta-box">
    <div class="meta-details">
      <div><strong>Belge Adı:</strong> ${filename}</div>
      <div><strong>Analiz Tarihi:</strong> ${analysisDate}</div>
      <div><strong>İncelenen Madde Sayısı:</strong> ${clauses.length}</div>
    </div>
    <div class="score-badge">
      ${score}/100<br><span style="font-size: 12px;">${riskLabel}</span>
    </div>
  </div>

  <div class="summary-box">
    <strong>📋 ÖZET DEĞERLENDİRME:</strong><br>
    ${data?.summary || "Sözleşme Türk Borçlar Kanunu'nun konut ve çatılı işyeri kiraları hükümleri kapsamında denetlenmiştir."}
  </div>

  <div class="section-heading">MADDE MADDE HUKUKİ İNCELEME VE RİSKLER</div>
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
    <div class="legal-ref">⚖️ Kanun Karşılığı: ${c.legalReferenceTitle} ${c.legalReferenceCitation || ""}</div>
    <div class="explanation">💡 <strong>Hukuki Açıklama:</strong> ${c.plainLanguageExplanation}</div>
    ${c.suggestedRevision ? `<div class="revision">✍️ <strong>Önerilen Yasal Düzenleme:</strong><br>"${c.suggestedRevision}"</div>` : ""}
  </div>
`;
      });

      htmlContent += `
  <div class="disclaimer">
    📌 <strong>YASAL BİLGİLENDİRME:</strong> Bu rapor 6098 sayılı Türk Borçlar Kanunu ve ilgili mevzuat uyarınca otomatik olarak üretilmiştir. Tamamen ön bilgilendirme amaçlıdır; 1136 sayılı Avukatlık Kanunu kapsamında resmi hukuki danışmanlık hizmeti yerine geçmez.
  </div>
</body>
</html>`;

      // 2. Generate Native PDF file on device storage with expo-print
      const { uri } = await Print.printToFileAsync({
        html: htmlContent,
      });

      // 3. Open Native PDF Share / Save / Download sheet with expo-sharing
      const isAvailable = await Sharing.isAvailableAsync();
      if (isAvailable) {
        await Sharing.shareAsync(uri, {
          mimeType: "application/pdf",
          dialogTitle: `${cleanFilename} PDF Denetim Raporu`,
          UTI: "com.adobe.pdf",
        });
        return true;
      } else {
        Alert.alert("PDF Kaydedildi", `PDF dosyanız oluşturuldu: ${uri}`);
        return true;
      }
    } catch (err: any) {
      Alert.alert("PDF Oluşturma Hatası", "PDF raporu oluşturulurken bir sorun oluştu: " + (err?.message || ""));
      return false;
    }
  }
}
