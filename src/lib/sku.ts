const transliteration: Record<string, string> = {
  ا: "A", آ: "A", أ: "A", إ: "E", ب: "B", پ: "P", ت: "T", ث: "S", ج: "J", چ: "CH", ح: "H", خ: "KH",
  د: "D", ذ: "Z", ر: "R", ز: "Z", ژ: "ZH", س: "S", ش: "SH", ص: "S", ض: "Z", ط: "T", ظ: "Z", ع: "A", غ: "GH",
  ف: "F", ق: "GH", ک: "K", ك: "K", گ: "G", ل: "L", م: "M", ن: "N", و: "V", ه: "H", ة: "H", ی: "Y", ي: "Y", ئ: "Y",
  "ء": "", "ٔ": "", "ٍ": "", "َ": "", "ُ": "", "ِ": "", "ّ": "", "ْ": "",
};

const digitMap: Record<string, string> = {
  "۰": "0", "۱": "1", "۲": "2", "۳": "3", "۴": "4", "۵": "5", "۶": "6", "۷": "7", "۸": "8", "۹": "9",
  "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4", "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9",
};

/** Produces a URL/database-safe ASCII SKU from product names, options, or user input. */
export function normalizeSku(...parts: string[]): string {
  const text = parts.filter(Boolean).join("-").replace(/[\u06F0-\u06F9\u0660-\u0669]/g, (digit) => digitMap[digit] ?? digit)
    .replace(/[\u0600-\u06FF]/g, (letter) => transliteration[letter] ?? "-")
    .normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .toUpperCase().replace(/[^A-Z0-9_-]+/g, "-").replace(/[-_]{2,}/g, "-").replace(/^[-_]+|[-_]+$/g, "");
  return text.slice(0, 60).replace(/[-_]+$/g, "");
}
