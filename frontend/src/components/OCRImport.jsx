import { useEffect, useRef, useState } from "react";
import { createWorker } from "tesseract.js";

import {
  Upload,
  BookOpen,
  Library,
  Loader2,
  X,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

import {
  cleanOCRText,
  detectQuranReference,
  detectHadithReference,
  QURAN_SURAH_NAMES,
} from "../utils/ocrHelpers";


function OCRImport({ onAddToPreview }) {

const ocrResultRef = useRef(null);
const ocrExtractedRef = useRef(null);
const ocrPrepareRef = useRef(null);
const shouldScrollToPrepareRef = useRef(false);

const [ocrImportType, setOcrImportType] = useState("quran");
const [ocrImage, setOcrImage] = useState(null);
const [ocrText, setOcrText] = useState("");
const [ocrLanguage, setOcrLanguage] = useState("guj");
const [ocrProcessing, setOcrProcessing] = useState(false);
const [ocrProgress, setOcrProgress] = useState(0);
const [ocrError, setOcrError] = useState("");
const [ocrImportRow, setOcrImportRow] = useState(null);

const addOCRRowToImportPreview = () => {
  if (!ocrImportRow) {
    return;
  }

  if (ocrImportType === "quran") {
    if (
      !ocrImportRow.surahName.trim() ||
      !ocrImportRow.surahNumber ||
      !ocrImportRow.ayahNumber ||
      !ocrImportRow.content.trim()
    ) {
      alert(
        "Please fill Surah Name, Surah Number, Ayah Number and Content."
      );
      return;
    }
  } else {
    if (
      !ocrImportRow.collection.trim() ||
      !ocrImportRow.hadithNumber.trim() ||
      !ocrImportRow.content.trim()
    ) {
      alert(
        "Please fill Collection, Hadith Number and Content."
      );
      return;
    }
  }

  onAddToPreview(ocrImportRow);

  setOcrImportRow(null);
  resetOCR();
};

      // ==========================================
  // PREPROCESS IMAGE FOR OCR
  // ==========================================

 const preprocessImageForOCR = (file) => {
  return new Promise((resolve, reject) => {
    const image = new Image();

    image.onload = () => {
      try {
        // Keep the full image and enlarge it for better OCR
        const scale = 3;

        const canvas = document.createElement("canvas");

        const context = canvas.getContext("2d", {
          willReadFrequently: true,
        });

        if (!context) {
          reject(
            new Error("Unable to create image processing context.")
          );
          return;
        }

        const width = Math.round(image.naturalWidth * scale);
        const height = Math.round(image.naturalHeight * scale);

        canvas.width = width;
        canvas.height = height;

        // ==========================================
        // DRAW FULL IMAGE
        // ==========================================

        context.imageSmoothingEnabled = true;
        context.imageSmoothingQuality = "high";

        context.drawImage(
          image,
          0,
          0,
          width,
          height
        );

        // ==========================================
        // IMAGE PROCESSING
        // Grayscale + moderate contrast
        // NO HARD THRESHOLD
        // ==========================================

        const imageData = context.getImageData(
          0,
          0,
          width,
          height
        );

        const pixels = imageData.data;

        const contrast = 1.05;

        for (let i = 0; i < pixels.length; i += 4) {
          const red = pixels[i];
          const green = pixels[i + 1];
          const blue = pixels[i + 2];

          // Convert RGB → grayscale
          const gray =
            0.299 * red +
            0.587 * green +
            0.114 * blue;

          // Moderate contrast enhancement
          const adjusted =
            (gray - 128) * contrast + 128;

          const value = Math.max(
            0,
            Math.min(255, adjusted)
          );

          pixels[i] = value;
          pixels[i + 1] = value;
          pixels[i + 2] = value;
        }

        context.putImageData(imageData, 0, 0);

        resolve(canvas);
      } catch (error) {
        reject(error);
      }
    };

    image.onerror = () => {
      reject(
        new Error(
          "Failed to load image for OCR processing."
        )
      );
    };

    image.src = URL.createObjectURL(file);
  });
};

// ==========================================
  // HANDLE OCR IMAGE
  // ==========================================

  const handleOCRImageChange = async (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image file.");
      return;
    }

    setOcrImage(file);
    setOcrText("");
    setOcrError("");
    setOcrProgress(0);
    setOcrProcessing(true);

    let worker;

    try {
      // ==========================================
      // STEP 1: PREPROCESS IMAGE
      // ==========================================

      setOcrProgress(5);

      const processedImage = await preprocessImageForOCR(file);

      setOcrProgress(15);

      // ==========================================
      // STEP 2: CREATE TESSERACT WORKER
      // ==========================================

      worker = await createWorker(ocrLanguage, 1, {
        logger: (message) => {
          if (message.status === "recognizing text") {
            const progress = 15 + Math.round((message.progress || 0) * 85);

            setOcrProgress(progress);
          }
        },
      });

      // ==========================================
      // STEP 3: OCR
      // ==========================================
      
      const result = await worker.recognize(processedImage);

      const extractedText = result.data.text?.trim() || "";

      if (!extractedText) {
        throw new Error("No text could be detected from this image.");
      }

      // ==========================================
      // STEP 4: SHOW RESULT
      // ==========================================

      setOcrProgress(100);
      setOcrText(extractedText);
    } catch (error) {
      console.error("OCR failed:", error);

      setOcrError(error.message || "Failed to extract text from the image.");
    } finally {
      if (worker) {
        await worker.terminate();
      }

      setOcrProcessing(false);
    }
  };

    // ==========================================
  // PREPARE OCR FOR IMPORT
  // ==========================================

 const prepareOCRForImport = () => {
 const rawText = ocrText.trim();

if (!rawText) {
  alert("No extracted text available.");
  return;
}

const text = cleanOCRText(rawText);

  if (ocrImportType === "quran") {
   const reference = detectQuranReference(text);

const surahNumber = Number(reference.surahNumber);

const surahName =
  QURAN_SURAH_NAMES[surahNumber] || "";

  shouldScrollToPrepareRef.current = true;

setOcrImportRow({
  type: "quran",
  surahName,
  surahNumber: reference.surahNumber,
  ayahNumber: reference.ayahNumber,
  content: text,
  topic: "",
  year: "",
  month: "",
});

    return;
  }

  const reference = detectHadithReference(text);

  shouldScrollToPrepareRef.current = true;

setOcrImportRow({
  type: "hadith",
  collection: reference.collection,
  hadithNumber: reference.hadithNumber,
  content: text,
  topic: "",
  year: "",
  month: "",
});
};

// ==========================================
// RESET OCR
// ==========================================

const resetOCR = () => {
  setOcrImage(null);
  setOcrText("");
  setOcrError("");
  setOcrProgress(0);
  setOcrProcessing(false);
  setOcrImportRow(null);
};

  // ==========================================
// AUTO-SCROLL TO SELECTED OCR IMAGE
// ==========================================

useEffect(() => {
  if (!ocrText || ocrProcessing) return;

  const timer = setTimeout(() => {
    ocrExtractedRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }, 150);

  return () => clearTimeout(timer);
}, [ocrText, ocrProcessing]);

useEffect(() => {
  if (!ocrImportRow || !shouldScrollToPrepareRef.current) {
    return;
  }

  shouldScrollToPrepareRef.current = false;

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      ocrPrepareRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  });
}, [ocrImportRow]);



return(

  /* ======================================
            OCR IMAGE IMPORT
        ====================================== */

        <div className="mt-6 rounded-xl border border-green-100 bg-green-50/40 p-4 scroll-mt-4 sm:p-6">
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-green-100 p-3 text-green-700">
              <Upload size={22} />
            </div>

            <div>
              <h3 className="text-lg font-bold text-gray-900">
                Import from Image (OCR)
              </h3>

              <p className="mt-1 text-sm leading-6 text-gray-500">
                Upload a photo containing Qur'an or Hadith content and extract
                the text automatically using OCR.
              </p>
            </div>
          </div>


          {/* OCR Type */}
          <div className="mt-5">
            <label className="text-sm font-medium text-gray-700">
              Content Type
            </label>

            <div className="mt-3 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setOcrImportType("quran")}
                className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-medium transition-all duration-200 active:scale-[0.98] ${
                  ocrImportType === "quran"
                    ? "border-green-700 bg-green-50 text-green-700"
                    : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                }`}
              >
                <BookOpen size={18} />
                Qur'an
              </button>

              <button
                type="button"
                onClick={() => setOcrImportType("hadith")}
                className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-medium transition-all duration-200 active:scale-[0.98] ${
                  ocrImportType === "hadith"
                    ? "border-green-700 bg-green-50 text-green-700"
                    : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                }`}
              >
                <Library size={18} />
                Hadith
              </button>
            </div>
          </div>

          {/* OCR Image Upload */}
          {/* OCR Language */}
          <div className="mt-5">
            <label className="text-sm font-medium text-gray-700">
              OCR Language
            </label>

            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <button
                type="button"
                onClick={() => setOcrLanguage("guj")}
                className={`flex cursor-pointer items-center justify-center rounded-lg border px-4 py-3 text-sm font-medium transition-all duration-200 active:scale-[0.98] ${
                  ocrLanguage === "guj"
                    ? "border-green-700 bg-green-50 text-green-700"
                    : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                }`}
              >
                ગુજરાતી
              </button>

              <button
                type="button"
                onClick={() => setOcrLanguage("hin")}
                className={`flex cursor-pointer items-center justify-center rounded-lg border px-4 py-3 text-sm font-medium transition-all duration-200 active:scale-[0.98] ${
                  ocrLanguage === "hin"
                    ? "border-green-700 bg-green-50 text-green-700"
                    : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                }`}
              >
                हिन्दी
              </button>

              <button
                type="button"
                onClick={() => setOcrLanguage("urd")}
                className={`flex cursor-pointer items-center justify-center rounded-lg border px-4 py-3 text-sm font-medium transition-all duration-200 active:scale-[0.98] ${
                  ocrLanguage === "urd"
                    ? "border-green-700 bg-green-50 text-green-700"
                    : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                }`}
              >
                اردو
              </button>

              <button
                type="button"
                onClick={() => setOcrLanguage("eng")}
                className={`flex cursor-pointer items-center justify-center rounded-lg border px-4 py-3 text-sm font-medium transition-all duration-200 active:scale-[0.98] ${
                  ocrLanguage === "eng"
                    ? "border-green-700 bg-green-50 text-green-700"
                    : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                }`}
              >
                English
              </button>
            </div>

            <p className="mt-2 text-xs text-gray-400">
              Select the primary language used in the uploaded image.
            </p>
          </div>

          {/* OCR Image Upload */}
          <div className="mt-5 rounded-lg border border-dashed border-green-200 bg-white p-5 text-center sm:p-8">
            <Upload size={32} className="mx-auto text-green-600" />

            <p className="mt-3 font-medium text-gray-700">Select an Image</p>

            <p className="mt-1 text-sm text-gray-500">
              Supported image formats: JPG, JPEG, PNG, WEBP
            </p>

            <label className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-green-700 px-5 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-green-800 active:scale-[0.98] transition-all duration-200">
              <Upload size={17} />
              Choose Image
              <input
                type="file"
                accept="image/*"
                onChange={handleOCRImageChange}
                className="hidden"
              />
            </label>
          </div>

          {/* Selected OCR Image */}
         
         {ocrImage && (
  <div ref={ocrResultRef} className="mt-4 scroll-mt-4">
              {/* Image Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-800">
                    Selected Image
                  </p>

                  <p className="mt-1 truncate text-xs text-gray-400">
                    {ocrImage.name}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={resetOCR}
                  className="shrink-0 rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600 cursor-pointer active:scale-[0.98] transition-all duration-200"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Image Preview */}
              <div className="overflow-hidden rounded-xl border border-gray-200 bg-gray-50 p-3">
  <img
    src={URL.createObjectURL(ocrImage)}
    alt="Selected OCR"
    className="mx-auto max-h-[55vh] max-w-full object-contain"
  />
</div>
</div>
         )}


              {/* OCR Processing */}
              {ocrProcessing && (
                <div className="mt-5 rounded-lg border border-green-200 bg-green-50 p-4">
                  <div className="flex items-center gap-3">
                    <Loader2
                      size={20}
                      className="shrink-0 animate-spin text-green-700"
                    />

                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-700">
                        Extracting text from image...
                      </p>

                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-white">
                        <div
                          className="h-full rounded-full bg-green-700 transition-all duration-300"
                          style={{
                            width: `${ocrProgress}%`,
                          }}
                        />
                      </div>

                      <p className="mt-1 text-xs text-gray-400">
                        {ocrProgress}% completed
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* OCR Error */}
              {ocrError && (
                <div className="mt-4 flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
                  <AlertCircle size={18} className="mt-0.5 shrink-0" />

                  <div>
                    <p className="font-medium">OCR failed</p>

                    <p className="mt-1">{ocrError}</p>
                  </div>
                </div>
              )}

              {/* Extracted Text */}
              {ocrText && !ocrProcessing && (
                <div
  ref={ocrExtractedRef}
  className="mt-4 w-full rounded-xl border border-gray-200 bg-white shadow-sm"
>
                  <div className="flex items-center justify-between gap-3 border-b border-gray-200 px-4 py-3">
                    <h3 className="font-semibold text-gray-900">
                      Extracted Text
                    </h3>

                    <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                      OCR Complete
                    </span>
                  </div>

                  <div className="p-4">
                    <textarea
                      value={ocrText}
                      onChange={(e) => setOcrText(e.target.value)}
                      className="h-[260px] w-full resize-none overflow-y-auto rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm leading-7 text-gray-700 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100 sm:h-[300px]"
                      placeholder="Extracted text will appear here..."
                    />

                    <button
                      type="button"
                      onClick={prepareOCRForImport}
                      className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-green-700 px-5 py-3 text-sm font-medium text-white transition-all duration-200 hover:bg-green-800 active:scale-[0.98] cursor-pointer"
                    >
                      <CheckCircle size={18} />
                      Prepare for Import
                    </button>
                  </div>
                </div>
              )}

          

          {/* OCR Import Preview */}
          {ocrImportRow && (
            <div
  ref={ocrPrepareRef}
  className="mt-4 w-full rounded-xl border border-green-200 bg-white p-4 shadow-sm scroll-mt-6 sm:p-5"
>
              <div className="flex items-center gap-3">
  <h3 className="font-semibold text-gray-900">
    Import Preview
  </h3>

  <span className="inline-flex shrink-0 items-center rounded-full border border-yellow-200 bg-yellow-50 px-3 py-1.5 text-xs font-semibold text-yellow-700">
    Verify Before Import
  </span>
</div>

<p className="mt-1 text-xs text-gray-500">
  Verify and correct the OCR data before importing.
</p>

              {ocrImportType === "quran" ? (
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Surah Name
                    </label>

                    <input
                      type="text"
                      value={ocrImportRow.surahName}
                      onChange={(e) =>
                        setOcrImportRow({
                          ...ocrImportRow,
                          surahName: e.target.value,
                        })
                      }
                      className="mt-2 w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                      placeholder="e.g. Al-Baqarah"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Surah Number
                    </label>

                    <input
                      type="number"
                      value={ocrImportRow.surahNumber}
                      onChange={(e) =>
                        setOcrImportRow({
                          ...ocrImportRow,
                          surahNumber: e.target.value,
                        })
                      }
                      className="mt-2 w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                      placeholder="e.g. 2"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Ayah Number
                    </label>

                    <input
                      type="number"
                      value={ocrImportRow.ayahNumber}
                      onChange={(e) =>
                        setOcrImportRow({
                          ...ocrImportRow,
                          ayahNumber: e.target.value,
                        })
                      }
                      className="mt-2 w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                      placeholder="e.g. 255"
                    />
                  </div>

                  <div className="md:col-span-3">
                    <label className="text-sm font-medium text-gray-700">
                      Content
                    </label>

                    <textarea
                      value={ocrImportRow.content}
                      onChange={(e) =>
                        setOcrImportRow({
                          ...ocrImportRow,
                          content: e.target.value,
                        })
                      }
                      className="mt-2 min-h-[250px] w-full resize-y rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm leading-7 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                      placeholder="Qur'an content..."
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Topic
                    </label>

                    <input
                      type="text"
                      value={ocrImportRow.topic}
                      onChange={(e) =>
                        setOcrImportRow({
                          ...ocrImportRow,
                          topic: e.target.value,
                        })
                      }
                      className="mt-2 w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                      placeholder="Topic"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Year
                    </label>

                    <input
                      type="text"
                      value={ocrImportRow.year}
                      onChange={(e) =>
                        setOcrImportRow({
                          ...ocrImportRow,
                          year: e.target.value,
                        })
                      }
                      className="mt-2 w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                      placeholder="Year"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Month
                    </label>

                    <input
                      type="text"
                      value={ocrImportRow.month}
                      onChange={(e) =>
                        setOcrImportRow({
                          ...ocrImportRow,
                          month: e.target.value,
                        })
                      }
                      className="mt-2 w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                      placeholder="Month"
                    />
                  </div>
                </div>
              ) : (
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Collection
                    </label>

                    <input
                      type="text"
                      value={ocrImportRow.collection}
                      onChange={(e) =>
                        setOcrImportRow({
                          ...ocrImportRow,
                          collection: e.target.value,
                        })
                      }
                      className="mt-2 w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                      placeholder="e.g. Sahih Bukhari"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Hadith Number
                    </label>

                    <input
                      type="text"
                      value={ocrImportRow.hadithNumber}
                      onChange={(e) =>
                        setOcrImportRow({
                          ...ocrImportRow,
                          hadithNumber: e.target.value,
                        })
                      }
                      className="mt-2 w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                      placeholder="Hadith number"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Topic
                    </label>

                    <input
                      type="text"
                      value={ocrImportRow.topic}
                      onChange={(e) =>
                        setOcrImportRow({
                          ...ocrImportRow,
                          topic: e.target.value,
                        })
                      }
                      className="mt-2 w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                      placeholder="Topic"
                    />
                  </div>

                  <div className="md:col-span-3">
                    <label className="text-sm font-medium text-gray-700">
                      Content
                    </label>

                    <textarea
                      value={ocrImportRow.content}
                      onChange={(e) =>
                        setOcrImportRow({
                          ...ocrImportRow,
                          content: e.target.value,
                        })
                      }
                      className="mt-2 min-h-[250px] w-full resize-y rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm leading-7 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                      placeholder="Hadith content..."
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Year
                    </label>

                    <input
                      type="text"
                      value={ocrImportRow.year}
                      onChange={(e) =>
                        setOcrImportRow({
                          ...ocrImportRow,
                          year: e.target.value,
                        })
                      }
                      className="mt-2 w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                      placeholder="Year"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Month
                    </label>

                    <input
                      type="text"
                      value={ocrImportRow.month}
                      onChange={(e) =>
                        setOcrImportRow({
                          ...ocrImportRow,
                          month: e.target.value,
                        })
                      }
                      className="mt-2 w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                      placeholder="Month"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

                   <div className="mt-6">
            <button
              type="button"
              onClick={addOCRRowToImportPreview}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-green-700 px-5 py-3 text-sm font-medium text-white transition-all duration-200 hover:bg-green-800 active:scale-[0.98] cursor-pointer"
            >
              <CheckCircle size={18} />
              Add to Import Preview
            </button>
          </div>
        </div>
      );
}

export default OCRImport;