// Source: teknikaltyapi.yaml → architecture.data_flow_analysis, rag_pipeline (100% Real Document Analysis)

import { ClientClauseSegmenter, SegmentedClause } from "./clauseSegmenter";
import { LocalContractStorage } from "./contractStorage";
import { ClientLLMService } from "./llmService";
import { LocalRAGEngine } from "./localRagEngine";
import { ClientOCRService } from "./ocrService";

export interface AnalyzedClause {
  id: string;
  clauseNumber: string;
  title: string;
  riskLevel: "safe" | "warning" | "critical";
  riskScore: number;
  originalText: string;
  legalReferenceTitle: string;
  legalReferenceCitation: string;
  plainLanguageExplanation: string;
  suggestedRevision?: string;
}

export interface ContractAnalysisData {
  id: string;
  filename: string;
  fileSizeFormatted: string;
  overallScore: number;
  overallRiskLevel: "safe" | "warning" | "critical";
  summary: string;
  clauses: AnalyzedClause[];
}

export class ContractAnalysisService {
  /**
   * Complete 100% Real Document Analysis Pipeline:
   * 1. Extract and normalize actual document text (No dummy fallback)
   * 2. Pure JS Multi-clause Segmentation
   * 3. Local RAG Retrieval against legal corpus (TBK 344, 346, 342, 352, 325, 301, 120, VUK 268)
   * 4. LLM Analysis with Gemini Flash / deterministic rule engine
   * 5. Local Storage persistence
   */
  static async analyzeDocumentAsync(
    filename: string,
    fileSizeBytes: number,
    rawText?: string | null
  ): Promise<ContractAnalysisData> {
    const sizeKb = (fileSizeBytes / 1024).toFixed(1);
    const sizeFormatted = `${sizeKb} KB`;

    // 1. Clean and normalize actual text
    const cleanText = ClientOCRService.normalizeTurkishText(rawText || "");
    const lower = cleanText.toLowerCase();

    // 2. Validate whether document is an actual rental contract
    const rentalKeywords = [
      "kira", "kiracı", "kiraya veren", "depozito", "tahliye", "sözleşme",
      "taşınmaz", "bedeli", "ödeyecektir", "kiralayan", "konut", "işyeri",
      "temerrüt", "daire", "gayrimenkul", "mecur", "kiralanan", "aidat", "güvence"
    ];

    const matchCount = rentalKeywords.filter((kw) => lower.includes(kw)).length;
    const isCodeOrDiagram = lower.includes("flowchart") || lower.includes("graph td") || lower.includes("subgraph");

    // If completely unrelated image/code or no rental keywords found
    if ((matchCount < 2 || isCodeOrDiagram) && cleanText.length > 0) {
      return {
        id: `contract_${Date.now()}`,
        filename,
        fileSizeFormatted: sizeFormatted,
        overallScore: 20,
        overallRiskLevel: "warning",
        summary: "Yüklenen belge veya görsel geçerli bir kira sözleşmesi olarak algılanamadı. Lütfen içerisinde taraflar, kira bedeli ve maddeler bulunan geçerli bir kira sözleşmesi yükleyin.",
        clauses: [
          {
            id: "uyari_1",
            clauseNumber: "!",
            title: "Geçerli Kira Sözleşmesi Bulunamadı",
            riskLevel: "warning",
            riskScore: 20,
            originalText: cleanText.length > 200 ? cleanText.substring(0, 200) + "..." : cleanText,
            legalReferenceTitle: "6098 Sayılı Türk Borçlar Kanunu",
            legalReferenceCitation: "[Kaynak: TBK Genel]",
            plainLanguageExplanation: "Yüklediğiniz dosyada veya görselde konut/işyeri kira sözleşmesine ait yasal hükümler tespit edilemedi. Belgenin net bir kira sözleşmesi sayfası olduğundan emin olun.",
            suggestedRevision: "Lütfen geçerli bir kira sözleşmesi (.docx, .pdf veya fotoğraf) yükleyiniz.",
          },
        ],
      };
    }

    // 3. Pure JS Clause Segmentation on the REAL text
    let segmented: SegmentedClause[] = ClientClauseSegmenter.segment(cleanText);

    // If text is present but not segmented, create a clause from the actual text
    if (segmented.length === 0 && cleanText.length > 20) {
      segmented = [
        {
          id: "madde_1",
          clauseNumber: "1",
          title: "Sözleşme Metni",
          text: cleanText,
        },
      ];
    }

    const clauses: AnalyzedClause[] = [];

    if (segmented.length > 0) {
      // 3 & 4. Single-Shot Unified Batch Analysis (1 API call instead of 30x sequential loop)
      const batchResults = await ClientLLMService.analyzeContractBatch(segmented);

      for (let i = 0; i < segmented.length; i++) {
        const seg = segmented[i];
        const analysis = batchResults[i] || ClientLLMService.evaluateLocally(seg.text, []);

        const citationMatch = analysis.plain_language_explanation.match(/\[Kaynak:\s*([^\]]+)\]/i);
        const refCitation = analysis.legal_reference_citation || (citationMatch ? `[Kaynak: ${citationMatch[1]}]` : "[Kaynak: TBK Genel]");
        const refTitle = analysis.legal_reference_title || "TBK Genel Hükümler";

        clauses.push({
          id: seg.id,
          clauseNumber: seg.clauseNumber,
          title: seg.title || `Madde ${seg.clauseNumber}`,
          riskLevel: analysis.risk_level,
          riskScore: analysis.risk_score,
          originalText: seg.text,
          legalReferenceTitle: refTitle,
          legalReferenceCitation: refCitation,
          plainLanguageExplanation: analysis.plain_language_explanation,
          suggestedRevision: analysis.suggested_revision,
        });
      }
    }

    // If document is completely empty or unreadable, return explicit warning (NEVER manufacture fake clauses)
    if (clauses.length === 0) {
      clauses.push({
        id: "madde_1",
        clauseNumber: "1",
        title: "Okunamayan Belge",
        riskLevel: "warning",
        riskScore: 50,
        originalText: "Dosya içeriğinden okunabilir metin çıkarılamadı.",
        legalReferenceTitle: "TBK Genel",
        legalReferenceCitation: "[Kaynak: tbk genel]",
        plainLanguageExplanation: "Yüklediğiniz dosyadan metin okunamadı. Lütfen dosyanızın taranmış görsel olmadığını veya .docx / .pdf olarak kaydedildiğini kontrol edin.",
      });
    }

    // 5. Aggregate overall score
    const avgScore = Math.round(
      clauses.reduce((acc, c) => acc + c.riskScore, 0) / clauses.length
    );

    const overallRiskLevel =
      avgScore >= 70 ? "critical" : avgScore >= 40 ? "warning" : "safe";

    const criticalCount = clauses.filter((c) => c.riskLevel === "critical").length;
    const warningCount = clauses.filter((c) => c.riskLevel === "warning").length;
    const safeCount = clauses.filter((c) => c.riskLevel === "safe").length;

    const resultData: ContractAnalysisData = {
      id: `analysis-${Date.now()}`,
      filename,
      fileSizeFormatted: sizeFormatted,
      overallScore: avgScore,
      overallRiskLevel,
      summary: `${filename} belgesi incelendi. Toplam ${clauses.length} madde analiz edildi: ${criticalCount} Yüksek Risk, ${warningCount} Dikkat/Uyarı, ${safeCount} Güvenli madde tespit edildi.`,
      clauses,
    };

    // Save to local on-device storage
    await LocalContractStorage.saveAnalysis(resultData);

    return resultData;
  }

  /**
   * Synchronous alias for backward compatibility.
   */
  static analyzeContract(
    filename: string,
    fileSizeBytes: number,
    rawText?: string | null
  ): ContractAnalysisData {
    const cleanText = ClientOCRService.normalizeTurkishText(rawText || "");
    const segmented = ClientClauseSegmenter.segment(cleanText);

    const clauses: AnalyzedClause[] = segmented.map((seg) => {
      const retrieval = LocalRAGEngine.retrieveLegalReferences(seg.text, 3);
      const analysis = ClientLLMService.evaluateLocally(seg.text, retrieval.matches);
      const topRef = retrieval.matches.length > 0 ? retrieval.matches[0] : null;

      return {
        id: seg.id,
        clauseNumber: seg.clauseNumber,
        title: seg.title,
        riskLevel: analysis.risk_level,
        riskScore: analysis.risk_score,
        originalText: seg.text,
        legalReferenceTitle: topRef ? `${topRef.title} (${topRef.article_number})` : "TBK Genel",
        legalReferenceCitation: topRef ? `[Kaynak: ${topRef.source_type} ${topRef.article_number}]` : "[Kaynak: tbk]",
        plainLanguageExplanation: analysis.plain_language_explanation,
        suggestedRevision: analysis.suggested_revision,
      };
    });

    const avgScore = clauses.length > 0
      ? Math.round(clauses.reduce((acc, c) => acc + c.riskScore, 0) / clauses.length)
      : 50;

    return {
      id: `analysis-${Date.now()}`,
      filename,
      fileSizeFormatted: `${(fileSizeBytes / 1024).toFixed(1)} KB`,
      overallScore: avgScore,
      overallRiskLevel: avgScore >= 70 ? "critical" : avgScore >= 40 ? "warning" : "safe",
      summary: `${filename} belgesi incelendi. Toplam ${clauses.length} madde analiz edildi.`,
      clauses,
    };
  }
}
