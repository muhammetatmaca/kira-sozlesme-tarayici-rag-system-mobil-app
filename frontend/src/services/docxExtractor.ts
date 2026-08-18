// Source: Fast Pure-JS DOCX ZIP XML Text Extractor with pako

import pako from "pako";

export class DocxExtractor {
  /**
   * Converts base64 string to Uint8Array.
   */
  static base64ToUint8Array(base64: string): Uint8Array {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    const clean = base64.replace(/[^A-Za-z0-9+/]/g, "");
    const len = clean.length;
    const bufferLength = (len * 3) >> 2;
    const bytes = new Uint8Array(bufferLength);
    let p = 0;

    for (let i = 0; i < len; i += 4) {
      const a = chars.indexOf(clean[i]);
      const b = chars.indexOf(clean[i + 1]);
      const c = chars.indexOf(clean[i + 2]);
      const d = chars.indexOf(clean[i + 3]);

      bytes[p++] = (a << 2) | (b >> 4);
      if (c >= 0) bytes[p++] = ((b & 15) << 4) | (c >> 2);
      if (d >= 0) bytes[p++] = ((c & 3) << 6) | d;
    }
    return bytes.subarray(0, p);
  }

  /**
   * Unzips word/document.xml from DOCX binary bytes and extracts all text runs.
   */
  static extractTextFromDocxBytes(bytes: Uint8Array): string {
    try {
      let offset = 0;
      const totalLen = bytes.length;

      // Scan for ZIP local headers (signature: 0x50 0x4B 0x03 0x04)
      while (offset < totalLen - 30) {
        if (
          bytes[offset] === 0x50 &&
          bytes[offset + 1] === 0x4b &&
          bytes[offset + 2] === 0x03 &&
          bytes[offset + 3] === 0x04
        ) {
          const compMethod = bytes[offset + 8] | (bytes[offset + 9] << 8);
          const compSize =
            bytes[offset + 18] |
            (bytes[offset + 19] << 8) |
            (bytes[offset + 20] << 16) |
            (bytes[offset + 21] << 24);
          const filenameLen = bytes[offset + 26] | (bytes[offset + 27] << 8);
          const extraLen = bytes[offset + 28] | (bytes[offset + 29] << 8);

          const filenameStart = offset + 30;
          const filenameBytes = bytes.subarray(filenameStart, filenameStart + filenameLen);
          let filename = "";
          for (let i = 0; i < filenameBytes.length; i++) {
            filename += String.fromCharCode(filenameBytes[i]);
          }

          const dataStart = filenameStart + filenameLen + extraLen;

          if (filename === "word/document.xml") {
            const fileData = bytes.subarray(dataStart, dataStart + (compSize > 0 ? compSize : totalLen - dataStart));
            let xmlStr = "";

            if (compMethod === 8) {
              // Deflate compressed
              const inflated = pako.inflateRaw(fileData);
              xmlStr = new TextDecoder("utf-8").decode(inflated);
            } else if (compMethod === 0) {
              // Stored uncompressed
              xmlStr = new TextDecoder("utf-8").decode(fileData);
            } else {
              try {
                const inflated = pako.inflate(fileData);
                xmlStr = new TextDecoder("utf-8").decode(inflated);
              } catch {
                xmlStr = new TextDecoder("utf-8").decode(fileData);
              }
            }

            // Extract text from XML <w:p> paragraphs and <w:t> tags
            const paragraphs = xmlStr.split(/<\/w:p>/);
            const extractedParagraphs: string[] = [];

            for (const pXml of paragraphs) {
              const matches = pXml.match(/<w:t[^>]*>([^<]+)<\/w:t>/g);
              if (matches && matches.length > 0) {
                const lineText = matches
                  .map((m) => m.replace(/<[^>]+>/g, ""))
                  .join("");
                if (lineText.trim().length > 0) {
                  extractedParagraphs.push(lineText.trim());
                }
              }
            }

            if (extractedParagraphs.length > 0) {
              return extractedParagraphs.join("\n\n");
            }
          }

          offset = dataStart + (compSize > 0 ? compSize : 1);
        } else {
          offset++;
        }
      }
    } catch (e) {
      console.warn("DOCX Unzip parsing error:", e);
    }
    return "";
  }

  /**
   * Extracts text from DOCX Base64 string.
   */
  static extractFromBase64(base64Str: string): string {
    const bytes = this.base64ToUint8Array(base64Str);
    return this.extractTextFromDocxBytes(bytes);
  }
}
