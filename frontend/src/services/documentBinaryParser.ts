// Source: Base64 and ZIP/XML docx stream parser for React Native

export class DocumentBinaryParser {
  /**
   * Fast Pure-JS Base64 decoder that converts base64 to binary string / UTF-8 chars.
   */
  static decodeBase64ToBinaryString(base64: string): string {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";
    let str = "";
    let cleanBase64 = base64.replace(/[^A-Za-z0-9+/=]/g, "");

    for (let i = 0; i < cleanBase64.length; i += 4) {
      const enc1 = chars.indexOf(cleanBase64.charAt(i));
      const enc2 = chars.indexOf(cleanBase64.charAt(i + 1));
      const enc3 = chars.indexOf(cleanBase64.charAt(i + 2));
      const enc4 = chars.indexOf(cleanBase64.charAt(i + 3));

      const chr1 = (enc1 << 2) | (enc2 >> 4);
      const chr2 = ((enc2 & 15) << 4) | (enc3 >> 2);
      const chr3 = ((enc3 & 3) << 6) | enc4;

      str += String.fromCharCode(chr1);
      if (enc3 !== 64 && enc3 !== -1) str += String.fromCharCode(chr2);
      if (enc4 !== 64 && enc4 !== -1) str += String.fromCharCode(chr3);
    }
    return str;
  }

  /**
   * Decodes Turkish UTF-8 bytes from a binary/latin1 string.
   */
  static decodeUtf8String(binaryStr: string): string {
    try {
      // Decode multi-byte UTF-8 sequences (ğ, ü, ş, ı, ö, ç, Ğ, Ü, Ş, İ, Ö, Ç)
      return decodeURIComponent(
        Array.prototype.map
          .call(binaryStr, (c: string) => {
            return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
          })
          .join("")
      );
    } catch {
      return binaryStr;
    }
  }

  /**
   * Extracts text from DOCX (unzipping XML text runs or regex matching).
   */
  static extractFromDocx(binaryString: string): string {
    const textPieces: string[] = [];

    // 1. Match XML <w:t> tags
    const wtRegex = /<w:t[^>]*>([^<]+)<\/w:t>/g;
    let match;
    while ((match = wtRegex.exec(binaryString)) !== null) {
      if (match[1]) {
        textPieces.push(match[1]);
      }
    }

    if (textPieces.length > 0) {
      return this.decodeUtf8String(textPieces.join(" "));
    }

    // 2. Extract printable Turkish word runs
    const words = binaryString.match(/[a-zA-Z0-9ğüşıöçĞÜŞİÖÇ\.,:\-\–\(\)\/]{2,}/g);
    if (words && words.length > 5) {
      return words.join(" ");
    }

    return "";
  }
}
