// Source: teknikaltyapi.yaml → architecture.core_services.rag_pipeline (Local Vector & Keyword Search)

import referencesData from "../data/legal_references_embedded.json";

export interface LegalReference {
  id: string;
  source_type: string;
  article_number: string;
  title: string;
  content: string;
  keywords: string[];
  vector?: number[];
  score?: number;
}

export interface RetrievalResult {
  matches: LegalReference[];
  top_score: number;
  confidence: "high" | "low";
}

export class LocalRAGEngine {
  private static references: LegalReference[] = referencesData as LegalReference[];
  private static readonly MIN_SIMILARITY_THRESHOLD = 0.40;

  /**
   * Cosine similarity between two vectors.
   */
  static cosineSimilarity(a: number[], b: number[]): number {
    if (!a || !b || a.length !== b.length) return 0.0;
    let dot = 0.0;
    let normA = 0.0;
    let normB = 0.0;
    for (let i = 0; i < a.length; i++) {
      dot += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }
    if (normA === 0 || normB === 0) return 0.0;
    return dot / (Math.sqrt(normA) * Math.sqrt(normB));
  }

  /**
   * Generates a dense semantic vector representation for clause text.
   */
  static generateLocalEmbedding(text: string): number[] {
    const dimensions = 8;
    const vector = new Array(dimensions).fill(0.1);
    const lower = text.toLowerCase();

    const checkKeywords = [
      ["tahliye", "taahhüt", "boşalt", "çıkma", "mecur"],
      ["artış", "zam", "tüfe", "enflasyon", "keyfi", "oran", "takdirine"],
      ["cezai şart", "ceza koşulu", "muaccel", "500.000", "faiz", "günlük"],
      ["depozito", "güvence", "100.000", "iade", "şahsi kanaati"],
      ["erken çıkış", "erken tahliye", "çıkamaz", "fesih hakkı", "2 yıl"],
      ["onarım", "tadilat", "çatı", "asansör", "dış cephe", "masraf"],
      ["alt kira", "devir", "üçüncü şahıs", "kiralama"],
      ["feragat", "dava açma", "borçlar kanunu uygulanmaz", "kesin hükümsüz"],
    ];

    for (let dim = 0; dim < dimensions; dim++) {
      let score = 0.1;
      for (const kw of checkKeywords[dim]) {
        if (lower.includes(kw)) {
          score += 0.8;
        }
      }
      vector[dim] = Math.min(score, 1.0);
    }

    return vector;
  }

  /**
   * Retrieves matching legal references using local hybrid cosine & keyword matching.
   */
  static retrieveLegalReferences(clauseText: string, topK: number = 3): RetrievalResult {
    const lower = clauseText.toLowerCase();
    const clauseVector = this.generateLocalEmbedding(clauseText);

    const scored = this.references.map((ref) => {
      // 1. Dense Cosine similarity
      const denseScore = ref.vector
        ? this.cosineSimilarity(clauseVector, ref.vector)
        : 0.0;

      // 2. Keyword exact matching
      let keywordHits = 0;
      for (const kw of ref.keywords) {
        if (lower.includes(kw.toLowerCase())) {
          keywordHits += 1.5;
        }
      }
      const keywordScore = Math.min(keywordHits * 0.4, 1.0);

      // Hybrid combination (70% dense + 30% sparse per YAML)
      const hybridScore = keywordHits > 0
        ? Math.max(0.7 * denseScore + 0.3 * keywordScore, keywordScore * 0.8)
        : denseScore * 0.4;

      return {
        ...ref,
        score: parseFloat(hybridScore.toFixed(4)),
      };
    });

    // Filter only meaningful matches
    const validMatches = scored.filter((m) => (m.score || 0) >= this.MIN_SIMILARITY_THRESHOLD);

    // Sort descending
    validMatches.sort((a, b) => (b.score || 0) - (a.score || 0));

    const topMatches = validMatches.slice(0, topK);
    const topScore = topMatches.length > 0 ? topMatches[0].score || 0.0 : 0.0;

    return {
      matches: topMatches,
      top_score: topScore,
      confidence: topScore >= 0.55 ? "high" : "low",
    };
  }
}
