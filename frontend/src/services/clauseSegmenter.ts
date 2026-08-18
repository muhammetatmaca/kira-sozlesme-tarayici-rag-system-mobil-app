// Source: teknikaltyapi.yaml → rag_pipeline.ingestion (Multi-format Turkish Contract Segmenter)

export interface SegmentedClause {
  id: string;
  clauseNumber: string;
  title: string;
  text: string;
  warning?: string;
}

export class ClientClauseSegmenter {
  /**
   * Segments any Turkish rental contract text into individual clauses.
   * Matches both newline-separated AND inline continuous text:
   * - "1. TARAFLAR", "2. KONU", "3. KİRA BEDELİ VE ÖDEME", "4. DEPOZİTO", "8. CEZAİ ŞARTLAR", "10. DİĞER HÜKÜMLER"
   * - "3.1.", "3.2.", "3.3.", "4.1.", "4.2.", "5.1.", "5.2.", "6.1.", "8.1.", "9.2.", "10.1."
   * - "MADDE 1", "Madde 2:", "§ 3", "1-", "1."
   */
  static segment(fullText: string): SegmentedClause[] {
    if (!fullText || typeof fullText !== "string" || fullText.trim().length === 0) {
      return [];
    }

    const cleanText = fullText.trim();

    // 1. Primary Lookahead Regex: Matches numbered articles, sub-clauses, or MADDE headers anywhere in the text
    const splitRegex = /(?=(?:(?:^|\s+)(?:(?:(?:MADDE|Madde|madde)\s*\d+[:\.\-]?)|(?:§\s*\d+[:\.\-]?)|(?:\d{1,2}\.\d{1,2}\.?\s+)|(?:\d{1,2}\.\s+[A-ZÇĞİÖŞÜ0-9\(\)\s\/\-]{3,})|(?:\d{1,2}[\.\-\)]\s+[A-ZÇĞİÖŞÜ])|(?:ÖZEL\s+ŞARTLAR|GENEL\s+ŞARTLAR|DİĞER\s+HÜKÜMLER)\s*[:\.\-]?)))/g;

    let rawChunks = cleanText
      .split(splitRegex)
      .map((c) => c.trim())
      .filter((c) => c.length > 10);

    // 2. Secondary fallback: Split by any \d.\d or \d. pattern
    if (rawChunks.length <= 1) {
      rawChunks = cleanText
        .split(/(?=(?:^|\s+)\d{1,2}(?:\.\d{1,2})?[\.\-\)]\s+)/)
        .map((c) => c.trim())
        .filter((c) => c.length > 10);
    }

    // 3. Tertiary fallback: Split by paragraphs or double newlines
    if (rawChunks.length <= 1) {
      rawChunks = cleanText
        .split(/(?:\r?\n){2,}/)
        .map((c) => c.trim())
        .filter((c) => c.length > 15);
    }

    // If still single long block, treat entire text as single clause
    if (rawChunks.length <= 1) {
      return [
        {
          id: "madde_1",
          clauseNumber: "1",
          title: "Sözleşme Genel Metni",
          text: cleanText,
          warning: "Açık madde ayracı bulunamadı, tüm metin tek bir madde olarak inceleniyor.",
        },
      ];
    }

    // Convert raw chunks to structured clauses
    return rawChunks.map((chunk, index) => {
      // Find the first line or first 60 chars
      const firstLine = chunk.split("\n")[0] || chunk.slice(0, 60);

      // Extract clause number (e.g., "3.1", "4", "8.1", "10")
      const numMatch = chunk.match(/^(?:(?:MADDE|Madde|§)\s*)?(\d{1,2}(?:\.\d{1,2})?)/i);
      const clauseNum = numMatch ? numMatch[1] : String(index + 1);

      // Extract clean title
      let title = firstLine
        .replace(/^(?:(?:MADDE|Madde|§)\s*)?\d{1,2}(?:\.\d{1,2})?[\s.:\-–]+/, "")
        .trim();

      if (!title || title.length < 3) {
        title = `Madde ${clauseNum}`;
      } else if (title.length > 60) {
        title = title.slice(0, 57) + "...";
      }

      return {
        id: `madde_${clauseNum.replace(/\./g, "_")}`,
        clauseNumber: clauseNum,
        title,
        text: chunk,
      };
    });
  }
}
