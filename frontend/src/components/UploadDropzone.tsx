// Source: frontend.yaml → components.UploadDropzone (Enhanced File Picker & Direct Text Input)

import React, { useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import * as DocumentPicker from "expo-document-picker";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  FileUp,
  UploadCloud,
  X,
} from "lucide-react-native";
import { colors } from "../tokens/colors";
import { radius } from "../tokens/radius";
import { spacing } from "../tokens/spacing";
import { typography } from "../tokens/typography";
import { Button } from "./Button";

export type UploadState = "idle" | "hover" | "drag_over" | "uploading" | "error" | "success";

export interface SelectedFile {
  name: string;
  uri: string;
  size?: number;
  mimeType?: string;
  rawText?: string;
}

export interface UploadDropzoneProps {
  state?: UploadState;
  progressPercent?: number; // 0 to 100
  errorMessage?: string;
  onFilePicked?: (file: SelectedFile) => void;
  onSelectFile?: () => void;
  onRetry?: () => void;
}

export const UploadDropzone: React.FC<UploadDropzoneProps> = ({
  state = "idle",
  progressPercent = 0,
  errorMessage,
  onFilePicked,
  onSelectFile,
  onRetry,
}) => {
  const [isPicking, setIsPicking] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [pasteModalVisible, setPasteModalVisible] = useState(false);
  const [pastedText, setPastedText] = useState("");

  const handlePickDocument = async () => {
    try {
      setIsPicking(true);
      setLocalError(null);

      const result = await DocumentPicker.getDocumentAsync({
        type: ["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "image/*", "text/*", "*/*"],
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const pickedAsset = result.assets[0];
        const filename = pickedAsset.name || "sozlesme.pdf";

        // Check for unsupported legacy .doc
        if (filename.toLowerCase().endsWith(".doc") && !filename.toLowerCase().endsWith(".docx")) {
          setLocalError("Eski .doc formatı desteklenmemektedir. Lütfen dosyanızı .docx veya PDF olarak kaydedip tekrar deneyin ya da 'Metin Yapıştır' seçeneğini kullanın.");
          return;
        }

        const selected: SelectedFile = {
          name: filename,
          uri: pickedAsset.uri,
          size: pickedAsset.size,
          mimeType: pickedAsset.mimeType,
        };

        if (onFilePicked) {
          onFilePicked(selected);
        } else if (onSelectFile) {
          onSelectFile();
        }
      }
    } catch (err: any) {
      setLocalError("Dosya seçilirken bir hata oluştu: " + (err?.message || ""));
    } finally {
      setIsPicking(false);
    }
  };

  const handleProcessPastedText = () => {
    if (!pastedText || pastedText.trim().length < 30) {
      setLocalError("Lütfen geçerli bir sözleşme metni girin (en az 30 karakter).");
      return;
    }

    setPasteModalVisible(false);
    if (onFilePicked) {
      onFilePicked({
        name: "Yapıştırılan_Sözleşme.txt",
        uri: "",
        size: pastedText.length,
        rawText: pastedText.trim(),
      });
    }
  };

  const isError = state === "error" || !!localError;
  const isSuccess = state === "success";
  const isUploading = state === "uploading" || isPicking;

  const borderColor = isError
    ? colors.risk.critical.base.light
    : isSuccess
    ? colors.risk.safe.base.light
    : "rgba(0,0,0,0.10)";

  const bgColor = isError
    ? colors.risk.critical.subtle.light
    : isSuccess
    ? colors.risk.safe.subtle.light
    : colors.surface.l1_card.light;

  return (
    <View style={styles.outerWrapper}>
      <Pressable
        onPress={handlePickDocument}
        disabled={isUploading}
        style={[
          styles.container,
          {
            borderColor,
            backgroundColor: bgColor,
            borderStyle: isUploading ? "solid" : "dashed",
          },
        ]}
      >
        {/* Icon Area */}
        <View style={styles.iconWrapper}>
          {isUploading ? (
            <ActivityIndicator size="large" color={colors.brand.primary.light} />
          ) : isError ? (
            <AlertCircle size={52} color={colors.risk.critical.base.light} />
          ) : isSuccess ? (
            <CheckCircle2 size={52} color={colors.risk.safe.base.light} />
          ) : (
            <UploadCloud size={52} color={colors.brand.primary.light} />
          )}
        </View>

        {/* Text Area */}
        <Text style={styles.title}>
          {isError
            ? "Yükleme Başarısız Oldu"
            : isSuccess
            ? "Sözleşme Yüklendi"
            : isUploading
            ? "Dosya Yükleniyor..."
            : "Kira Sözleşmenizi Yükleyin"}
        </Text>

        <Text style={styles.subtitle}>
          {isError
            ? localError || errorMessage || "Belge işlenirken bir hata oluştu."
            : isUploading
            ? "Dosya taranıyor ve maddeler ayrıştırılıyor..."
            : "Cihazınızdan PDF, DOCX, TXT veya fotoğraf seçin"}
        </Text>

        <Text style={styles.supportedFormats}>
          Maksimum: 10 MB (PDF, DOCX, TXT, PNG, JPG)
        </Text>

        {/* Action Buttons */}
        <View style={styles.buttonRow}>
          {isError ? (
            <Button
              variant="secondary"
              size="md"
              label="Tekrar Dene"
              onPress={onRetry || handlePickDocument}
              style={styles.ctaButton}
            />
          ) : (
            <>
              <Button
                variant="primary"
                size="md"
                icon={<FileUp size={18} color="#fff" />}
                label={isUploading ? "Seçiliyor..." : "Dosya Seç"}
                loading={isUploading}
                onPress={handlePickDocument}
                style={styles.ctaButton}
              />
              <Button
                variant="secondary"
                size="md"
                icon={<ClipboardList size={18} color={colors.brand.primary.light} />}
                label="Metin Yapıştır"
                onPress={() => setPasteModalVisible(true)}
                style={styles.ctaButton}
              />
            </>
          )}
        </View>

        {/* Progress bar */}
        {isUploading && (
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${progressPercent || 60}%` }]} />
          </View>
        )}
      </Pressable>

      {/* Direct Text Paste Modal */}
      <Modal
        visible={pasteModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setPasteModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Sözleşme Metnini Yapıştırın</Text>
              <Pressable onPress={() => setPasteModalVisible(false)} hitSlop={8}>
                <X size={20} color={colors.text.secondary.light} />
              </Pressable>
            </View>

            <Text style={styles.modalSub}>
              10+ sayfa dahil olmak üzere sözleşmenizin tüm metnini buraya yapıştırabilirsiniz. Tüm maddeler tek tek ayrıştırılıp incelenecektir.
            </Text>

            <TextInput
              style={styles.textArea}
              placeholder="Madde 1 - Kira Bedeli...&#10;Madde 2 - Tahliye Taahhüdü...&#10;Madde 3 - Depozito..."
              placeholderTextColor={colors.text.tertiary.light}
              multiline={true}
              numberOfLines={10}
              value={pastedText}
              onChangeText={setPastedText}
              textAlignVertical="top"
            />

            <View style={styles.modalFooter}>
              <Button
                variant="ghost"
                size="md"
                label="İptal"
                onPress={() => setPasteModalVisible(false)}
              />
              <Button
                variant="primary"
                size="md"
                label="Maddeleri Analiz Et"
                onPress={handleProcessPastedText}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  outerWrapper: {
    width: "100%",
  },
  container: {
    minHeight: 240,
    borderWidth: 2,
    borderRadius: radius.lg,
    padding: spacing.scale.xl,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    overflow: "hidden",
  },
  iconWrapper: {
    marginBottom: spacing.scale.sm,
  },
  title: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.h3.sizePx,
    fontWeight: "600",
    color: colors.text.primary.light,
    marginBottom: spacing.scale.xxs,
    textAlign: "center",
  },
  subtitle: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.body_s.sizePx,
    color: colors.text.secondary.light,
    marginBottom: spacing.scale.md,
    textAlign: "center",
  },
  supportedFormats: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.caption.sizePx,
    color: colors.text.tertiary.light,
    textAlign: "center",
    marginBottom: spacing.scale.md,
  },
  buttonRow: {
    flexDirection: "row",
    gap: spacing.scale.sm,
    flexWrap: "wrap",
    justifyContent: "center",
  },
  ctaButton: {
    minWidth: 130,
  },
  progressTrack: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: "rgba(0,0,0,0.06)",
  },
  progressFill: {
    height: "100%",
    backgroundColor: colors.brand.primary.light,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    padding: spacing.scale.lg,
  },
  modalCard: {
    backgroundColor: colors.surface.l1_card.light,
    borderRadius: radius.lg,
    padding: spacing.scale.lg,
    maxHeight: "85%",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.scale.xs,
  },
  modalTitle: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.h3.sizePx,
    fontWeight: "700",
    color: colors.text.primary.light,
  },
  modalSub: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.caption.sizePx,
    color: colors.text.secondary.light,
    marginBottom: spacing.scale.md,
    lineHeight: typography.scale.caption.sizePx * 1.4,
  },
  textArea: {
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.12)",
    borderRadius: radius.md,
    padding: spacing.scale.md,
    minHeight: 180,
    maxHeight: 280,
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.body_s.sizePx,
    color: colors.text.primary.light,
    backgroundColor: colors.surface.l0_base.light,
    marginBottom: spacing.scale.lg,
  },
  modalFooter: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: spacing.scale.sm,
  },
});
