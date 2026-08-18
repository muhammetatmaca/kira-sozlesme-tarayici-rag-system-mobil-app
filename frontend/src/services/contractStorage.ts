// Source: frontend.yaml → tokens, edge_cases.network_offline (Local SQLite/AsyncStorage persistence)

import AsyncStorage from "@react-native-async-storage/async-storage";
import { ContractAnalysisData } from "./contractAnalysisService";

const STORAGE_KEY_ANALYSES = "@kiraai_local_analyses_v1";

export class LocalContractStorage {
  /**
   * Saves an analysis result into local on-device storage.
   */
  static async saveAnalysis(analysis: ContractAnalysisData): Promise<void> {
    try {
      const existing = await this.getAllAnalyses();
      const updated = [analysis, ...existing.filter((a) => a.id !== analysis.id)];
      await AsyncStorage.setItem(STORAGE_KEY_ANALYSES, JSON.stringify(updated));
    } catch (e) {
      console.warn("Error saving analysis to local storage:", e);
    }
  }

  /**
   * Retrieves all stored analyses from local device storage.
   */
  static async getAllAnalyses(): Promise<ContractAnalysisData[]> {
    try {
      const json = await AsyncStorage.getItem(STORAGE_KEY_ANALYSES);
      return json ? JSON.parse(json) : [];
    } catch (e) {
      console.warn("Error reading analyses from local storage:", e);
      return [];
    }
  }

  /**
   * Deletes an analysis from device storage.
   */
  static async deleteAnalysis(id: string): Promise<void> {
    try {
      const existing = await this.getAllAnalyses();
      const filtered = existing.filter((a) => a.id !== id);
      await AsyncStorage.setItem(STORAGE_KEY_ANALYSES, JSON.stringify(filtered));
    } catch (e) {
      console.warn("Error deleting analysis from local storage:", e);
    }
  }
}
