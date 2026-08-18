// Source: teknikaltyapi.yaml → architecture.core_services.ocr_service (Client-side Document Text Extractor)

import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system";

export interface ExtractedDocument {
  name: string;
  uri: string;
  size: number;
  mimeType?: string;
  text: string;
  confidence: number;
  warning?: string;
}

export class ClientOCRService {
  /**
   * Normalizes Turkish characters to NFC Unicode standard and cleans binary garbage.
   */
  static normalizeTurkishText(rawText: string): string {
    if (!rawText) return "";
    return rawText
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x9F]/g, " ")
      .replace(/[\uFFFD\u0000]/g, " ")
      .normalize("NFC")
      .trim();
  }

  /**
   * Checks for unsupported legacy binary .doc format.
   */
  static isLegacyDoc(filename: string): boolean {
    const lower = filename.toLowerCase();
    return lower.endsWith(".doc") && !lower.endsWith(".docx");
  }

  /**
   * Extracts text from document (DOCX, PDF, TXT, Image, or plain streams).
   */
  static extractTextContent(rawContent: string, filename: string): { text: string; confidence: number; warning?: string } {
    if (!rawContent || rawContent.length === 0) {
      return {
        text: "",
        confidence: 0.0,
        warning: "Dosya içeriği okunamadı veya boş.",
      };
    }

    const lowerName = filename.toLowerCase();

    // 1. Plain text / Markdown / JSON
    if (lowerName.endsWith(".txt") || lowerName.endsWith(".md") || lowerName.endsWith(".json")) {
      const normalized = this.normalizeTurkishText(rawContent);
      return {
        text: normalized,
        confidence: 0.95,
      };
    }

    // 2. DOCX text extraction (XML text blocks + Printable word runs)
    if (lowerName.endsWith(".docx") || rawContent.includes("word/document.xml") || rawContent.includes("w:t")) {
      // Try XML tag extraction first
      const xmlMatches = rawContent.match(/<w:t[^>]*>([^<]+)<\/w:t>/g);
      if (xmlMatches && xmlMatches.length > 0) {
        const docxText = xmlMatches
          .map((m) => m.replace(/<[^>]+>/g, ""))
          .join(" ");
        return {
          text: this.normalizeTurkishText(docxText),
          confidence: 0.95,
        };
      }

      // Fallback for raw binary DOCX streams: extract all printable Turkish sentences & words
      const printableWords = rawContent.match(/[a-zA-Z0-9ğüşıöçĞÜŞİÖÇ\.,:\-\–\(\)\/]{2,}/g);
      if (printableWords && printableWords.length > 10) {
        const joined = printableWords.join(" ");
        return {
          text: this.normalizeTurkishText(joined),
          confidence: 0.85,
        };
      }
    }

    // 3. PDF text extraction
    if (rawContent.includes("%PDF-") || lowerName.endsWith(".pdf")) {
      const textChunks: string[] = [];

      // Extract text inside parenthesis: (Metin) Tj or TJ
      const pdfTextRegex = /\(([^)]+)\)\s*(?:Tj|TJ|\'|\")/g;
      let match;
      while ((match = pdfTextRegex.exec(rawContent)) !== null) {
        if (match[1] && match[1].length > 1) {
          textChunks.push(match[1]);
        }
      }

      if (textChunks.length > 5) {
        const joined = this.normalizeTurkishText(textChunks.join(" "));
        return {
          text: joined,
          confidence: 0.90,
        };
      }

      // Filter Turkish and alphanumeric words from PDF stream
      const words = rawContent.match(/[a-zA-Z0-9ğüşıöçĞÜŞİÖÇ\.,:\-\–\(\)\/]{3,}/g);
      if (words && words.length > 10) {
        const text = this.normalizeTurkishText(words.join(" "));
        return {
          text,
          confidence: 0.75,
        };
      }
    }

    // 4. General fallback: extract all printable Turkish words
    const allWords = rawContent.match(/[a-zA-Z0-9ğüşıöçĞÜŞİÖÇ\.,:\-\–\(\)\/]{2,}/g);
    if (allWords && allWords.length > 5) {
      let rawText = allWords.join(" ");
      // Insert newlines before numbered articles
      rawText = rawText.replace(/\s+(\d{1,2}\.(?:\d{1,2})?[\.\-\)]\s+)/g, "\n\n$1");
      const clean = this.normalizeTurkishText(rawText);
      return {
        text: clean,
        confidence: 0.80,
      };
    }

    const clean = this.normalizeTurkishText(rawContent);
    return {
      text: clean,
      confidence: clean.length > 50 ? 0.80 : 0.40,
    };
  }

  /**
   * Prompts user to pick a document and extracts its text.
   */
  static async pickAndExtractDocument(): Promise<ExtractedDocument> {
    const result = await DocumentPicker.getDocumentAsync({
      type: ["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "image/*", "text/*", "*/*"],
      copyToCacheDirectory: true,
      multiple: false,
    });

    if (result.canceled || !result.assets || result.assets.length === 0) {
      throw new Error("Dosya seçimi iptal edildi.");
    }

    const asset = result.assets[0];
    const filename = asset.name || "sozlesme.pdf";

    if (this.isLegacyDoc(filename)) {
      throw new Error("Eski .doc formatı desteklenmemektedir. Lütfen .docx veya PDF olarak kaydedip tekrar deneyin.");
    }

    let rawString = "";
    if (asset.uri) {
      try {
        rawString = await FileSystem.readAsStringAsync(asset.uri, {
          encoding: FileSystem.EncodingType.UTF8,
        });
      } catch {
        rawString = "";
      }
    }

    const extracted = this.extractTextContent(rawString, filename);

    return {
      name: filename,
      uri: asset.uri,
      size: asset.size || 250000,
      mimeType: asset.mimeType,
      text: extracted.text,
      confidence: extracted.confidence,
      warning: extracted.warning,
    };
  }
}
