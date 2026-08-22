 // ==========================================
// QUR'AN SURAH NAME MAP
// ==========================================

const QURAN_SURAH_NAMES = {
  1: "Al-Fatihah",
  2: "Al-Baqarah",
  3: "Aal-E-Imran",
  4: "An-Nisa",
  5: "Al-Ma'idah",
  6: "Al-An'am",
  7: "Al-A'raf",
  8: "Al-Anfal",
  9: "At-Tawbah",
  10: "Yunus",
  11: "Hud",
  12: "Yusuf",
  13: "Ar-Ra'd",
  14: "Ibrahim",
  15: "Al-Hijr",
  16: "An-Nahl",
  17: "Al-Isra",
  18: "Al-Kahf",
  19: "Maryam",
  20: "Ta-Ha",
  21: "Al-Anbiya",
  22: "Al-Hajj",
  23: "Al-Mu'minun",
  24: "An-Nur",
  25: "Al-Furqan",
  26: "Ash-Shu'ara",
  27: "An-Naml",
  28: "Al-Qasas",
  29: "Al-Ankabut",
  30: "Ar-Rum",
  31: "Luqman",
  32: "As-Sajdah",
  33: "Al-Ahzab",
  34: "Saba",
  35: "Fatir",
  36: "Ya-Sin",
  37: "As-Saffat",
  38: "Sad",
  39: "Az-Zumar",
  40: "Ghafir",
  41: "Fussilat",
  42: "Ash-Shura",
  43: "Az-Zukhruf",
  44: "Ad-Dukhan",
  45: "Al-Jathiyah",
  46: "Al-Ahqaf",
  47: "Muhammad",
  48: "Al-Fath",
  49: "Al-Hujurat",
  50: "Qaf",
  51: "Adh-Dhariyat",
  52: "At-Tur",
  53: "An-Najm",
  54: "Al-Qamar",
  55: "Ar-Rahman",
  56: "Al-Waqi'ah",
  57: "Al-Hadid",
  58: "Al-Mujadilah",
  59: "Al-Hashr",
  60: "Al-Mumtahanah",
  61: "As-Saff",
  62: "Al-Jumu'ah",
  63: "Al-Munafiqun",
  64: "At-Taghabun",
  65: "At-Talaq",
  66: "At-Tahrim",
  67: "Al-Mulk",
  68: "Al-Qalam",
  69: "Al-Haqqah",
  70: "Al-Ma'arij",
  71: "Nuh",
  72: "Al-Jinn",
  73: "Al-Muzzammil",
  74: "Al-Muddaththir",
  75: "Al-Qiyamah",
  76: "Al-Insan",
  77: "Al-Mursalat",
  78: "An-Naba",
  79: "An-Nazi'at",
  80: "Abasa",
  81: "At-Takwir",
  82: "Al-Infitar",
  83: "Al-Mutaffifin",
  84: "Al-Inshiqaq",
  85: "Al-Buruj",
  86: "At-Tariq",
  87: "Al-A'la",
  88: "Al-Ghashiyah",
  89: "Al-Fajr",
  90: "Al-Balad",
  91: "Ash-Shams",
  92: "Al-Layl",
  93: "Ad-Duha",
  94: "Ash-Sharh",
  95: "At-Tin",
  96: "Al-Alaq",
  97: "Al-Qadr",
  98: "Al-Bayyinah",
  99: "Az-Zalzalah",
  100: "Al-Adiyat",
  101: "Al-Qari'ah",
  102: "At-Takathur",
  103: "Al-Asr",
  104: "Al-Humazah",
  105: "Al-Fil",
  106: "Quraysh",
  107: "Al-Ma'un",
  108: "Al-Kawthar",
  109: "Al-Kafirun",
  110: "An-Nasr",
  111: "Al-Masad",
  112: "Al-Ikhlas",
  113: "Al-Falaq",
  114: "An-Nas",
};

// ==========================================
// HADITH COLLECTION NAMES
// ==========================================

const HADITH_COLLECTION_NAMES = [
  {
    name: "Sahih Bukhari",
    keywords: ["sahih bukhari", "bukhari", "bukhari sharif"],
  },
  {
    name: "Sahih Muslim",
    keywords: ["sahih muslim", "muslim", "muslim sharif"],
  },
  {
    name: "Sunan Abu Dawood",
    keywords: [
      "sunan abu dawood",
      "abu dawood",
      "abu dawud",
      "abudawood",
    ],
  },
  {
    name: "Jami at-Tirmidhi",
    keywords: [
      "jami at-tirmidhi",
      "jami tirmidhi",
      "tirmidhi",
      "tirmizi",
    ],
  },
  {
    name: "Sunan an-Nasa'i",
    keywords: [
      "sunan an-nasai",
      "sunan nasai",
      "nasai",
      "nasa'i",
    ],
  },
  {
    name: "Sunan Ibn Majah",
    keywords: [
      "sunan ibn majah",
      "ibn majah",
      "ibn maja",
    ],
  },
  {
    name: "Mishkat al-Masabih",
    keywords: [
      "mishkat al-masabih",
      "mishkat",
    ],
  },
  {
    name: "Riyad as-Salihin",
    keywords: [
      "riyad as-salihin",
      "riyad us salihin",
      "riyaz us saliheen",
      "riyad salihin",
    ],
  },
  {
    name: "Musnad Ahmad",
    keywords: [
      "musnad ahmad",
      "musnad ahmed",
      "ahmad",
    ],
  },
];

// ==========================================
// CLEAN OCR TEXT
// ==========================================

const cleanOCRText = (text) => {
  if (!text) {
    return "";
  }

  let cleaned = text;

  // Normalize different line endings
  cleaned = cleaned.replace(/\r\n/g, "\n");
  cleaned = cleaned.replace(/\r/g, "\n");

  // Remove excessive spaces around each line
  cleaned = cleaned
    .split("\n")
    .map((line) => line.trim())
    .join("\n");

  // Remove excessive blank lines
  cleaned = cleaned.replace(/\n{3,}/g, "\n\n");

  // Remove trailing spaces
  cleaned = cleaned.replace(/[ \t]+$/gm, "");

  return cleaned.trim();
};

// ==========================================
// DETECT QUR'AN REFERENCE FROM OCR TEXT
// ==========================================

const detectQuranReference = (text) => {

  const normalizeDigits = (value) => {
  return value
    .replace(/[૦-૯]/g, (digit) =>
      String("૦૧૨૩૪૫૬૭૮૯".indexOf(digit))
    )
    .replace(/[٠-٩]/g, (digit) =>
      String("٠١٢٣٤٥٦٧٨٩".indexOf(digit))
    )
    .replace(/[۰-۹]/g, (digit) =>
      String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit))
    )
    .replace(/[०-९]/g, (digit) =>
      String("०१२३४५६७८९".indexOf(digit))
    );
};

const normalizedText = normalizeDigits(text);

  const patterns = [

    // OCR format: Quran (01. 03 01. 159)
 /(?:quran|qur'an|kur'an|કુરઆન|કુઆન).*?0*1\s*[.,]\s*0*(\d{1,3}).*?0*1\s*[.,]\s*0*(\d{1,3})/i,

  // Standard: 3:159 / 3-159 / 3/159
  /\b(\d{1,3})\s*[:\-\/]\s*(\d{1,3})\b/,

  // OCR may convert separators to dots
  /\b(\d{1,3})\s*[,.]\s*(\d{1,3})\b/,

  // Surah 3 Ayah 159
  /(?:surah|سورۃ|سورة)\s*(\d{1,3}).*?(?:ayah|آیت|آية)\s*(\d{1,3})/i,

  // OCR form: Ch. 03 ... 159
  /(?:ch\.?|chapter)\s*0*(\d{1,3}).*?(?:vol\.?|volume|v\.?)\s*0*(\d{1,3})/i,

  // OCR may completely damage Ch/Vol but preserve
  // the two important numbers after Quran/Kuran
  /(?:quran|qur'an|kur'an|કુરઆન|કુઆન).*?(\d{1,3}).*?(\d{1,3})/i,
];

  for (const pattern of patterns) {
    const match = normalizedText.match(pattern);

    if (match) {
      const surahNumber = Number(match[1]);
      const ayahNumber = Number(match[2]);

      if (
        surahNumber >= 1 &&
        surahNumber <= 114 &&
        ayahNumber >= 1
      ) {
        return {
          surahNumber: String(surahNumber),
          ayahNumber: String(ayahNumber),
        };
      }
    }
  }

  return {
    surahNumber: "",
    ayahNumber: "",
  };
};

// ==========================================
// DETECT HADITH REFERENCE FROM OCR TEXT
// ==========================================

const detectHadithReference = (text) => {
  const normalizedText = text.trim();

  // ==========================================
  // NORMALIZE OCR DIGITS
  // Gujarati ૦-૯
  // Arabic ٠-٩
  // Persian ۰-۹
  // Hindi/Devanagari ०-९
  // ==========================================

  const normalizeDigits = (value) => {
    return value
      .replace(/[૦-૯]/g, (digit) =>
        String("૦૧૨૩૪૫૬૭૮૯".indexOf(digit))
      )
      .replace(/[٠-٩]/g, (digit) =>
        String("٠١٢٣٤٥٦٧٨٩".indexOf(digit))
      )
      .replace(/[۰-۹]/g, (digit) =>
        String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit))
      )
      .replace(/[०-९]/g, (digit) =>
        String("०१२३४५६७८९".indexOf(digit))
      );
  };

  const textWithNormalizedDigits = normalizeDigits(normalizedText);
  const lowerText = textWithNormalizedDigits.toLowerCase();

  // ==========================================
  // DETECT COLLECTION
  // ==========================================

  let collection = "";

  for (const item of HADITH_COLLECTION_NAMES) {
    const found = item.keywords.some((keyword) =>
      lowerText.includes(keyword.toLowerCase())
    );

    if (found) {
      collection = item.name;
      break;
    }
  }

  // ==========================================
  // DETECT HADITH NUMBER
  // ==========================================

  const numberPatterns = [
    // Hadith 1234
    /(?:hadith|hadees|hadeeth|حديث|हदीस)\s*(?:no\.?|number|num|#|نمبر|رقم)?\s*[:\-]?\s*(\d{1,6})/i,

    // Hadith No. 1234
    /(?:hadith|hadees|hadeeth)\s*(?:no\.?|number|num)\s*[:\-]?\s*(\d{1,6})/i,

    // No. 1234 / Number 1234 / #1234
    /(?:no\.?|number|num|#|نمبر|رقم)\s*[:\-]?\s*(\d{1,6})/i,

    // Collection name followed by number
    /(?:bukhari|muslim|dawood|dawud|tirmidhi|tirmizi|nasai|nasa'i|ibn\s*majah|mishkat|salihin|ahmad)\s*[:#,\-]?\s*(\d{1,6})/i,

    // Number at the beginning of a line
    /(?:^|\n|\r)\s*(\d{1,6})\s*(?:$|\n|\r)/,

    // #1234
    /#\s*(\d{1,6})/,
  ];

  let hadithNumber = "";

  for (const pattern of numberPatterns) {
    const match = textWithNormalizedDigits.match(pattern);

    if (match) {
      hadithNumber = match[1];
      break;
    }
  }

  // ==========================================
  // EXTRA FALLBACK
  // ==========================================
  // If collection is detected but no specific
  // "Hadith No." label exists, look for a
  // reasonable standalone number.
  // ==========================================

  if (!hadithNumber) {
    const allNumbers = [
      ...textWithNormalizedDigits.matchAll(/\b\d{1,6}\b/g),
    ];

    if (allNumbers.length === 1) {
      hadithNumber = allNumbers[0][0];
    }
  }

  return {
    collection,
    hadithNumber,
  };
};

export {
  QURAN_SURAH_NAMES,
  HADITH_COLLECTION_NAMES,
  cleanOCRText,
  detectQuranReference,
  detectHadithReference,
};