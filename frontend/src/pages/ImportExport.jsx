import { useState, useRef, useEffect } from "react";
import api from "../utils/api";
import Papa from "papaparse";
import * as XLSX from "xlsx";
import OCRImport from "../components/OCRImport";
import AlertModal from "../components/AlertModal";

import {
  Download,
  Upload,
  BookOpen,
  Library,
  Loader2,
  FileSpreadsheet,
  X,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

const EXPORT_API = "/api/import-export/export";

const QURAN_IMPORT_API = "/api/import-export/import/quran";

const HADITH_IMPORT_API = "/api/import-export/import/hadith";

function ImportExport() {
  const csvPreviewRef = useRef(null);

  const [exporting, setExporting] = useState("");
  const [importType, setImportType] = useState("quran");
  const [selectedFile, setSelectedFile] = useState(null);
  const [parsedRows, setParsedRows] = useState([]);
  const [previewRows, setPreviewRows] = useState([]);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const [importProgress, setImportProgress] = useState(0);
  const [parseError, setParseError] = useState("");
  const [alertModal, setAlertModal] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: "info",
  });

  useEffect(() => {
    if (previewRows.length === 0) return;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        csvPreviewRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    });
  }, [previewRows]);

  // ==========================================
  // CSV HELPERS
  // ==========================================

  const escapeCSV = (value) => {
    if (value === null || value === undefined) {
      return "";
    }

    const stringValue = String(value).replace(/"/g, '""');

    return `"${stringValue}"`;
  };

  const downloadCSV = (csvContent, fileName) => {
    const BOM = "\uFEFF";

    const blob = new Blob([BOM + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.setAttribute("download", fileName);

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  // ==========================================
  // EXPORT QUR'AN
  // ==========================================

  const exportQuran = async () => {
    try {
      setExporting("quran");

      const response = await api.get(EXPORT_API);

      const verses = response.data.quranVerses || [];

      const headers = [
        "Surah Name",
        "Surah Number",
        "Ayah Number",
        "Content",
        "Topic",
        "Year",
        "Month",
      ];

      const rows = [];

      verses.forEach((verse) => {
        if (verse.usages && verse.usages.length > 0) {
          verse.usages.forEach((usage) => {
            rows.push(
              [
                escapeCSV(verse.surahName),
                escapeCSV(verse.surahNumber),
                escapeCSV(verse.ayahNumber),
                escapeCSV(verse.content),
                escapeCSV(verse.topic?.name || ""),
                escapeCSV(usage.calendarYear?.year || ""),
                escapeCSV(usage.calendarMonth?.name || ""),
              ].join(","),
            );
          });
        } else {
          rows.push(
            [
              escapeCSV(verse.surahName),
              escapeCSV(verse.surahNumber),
              escapeCSV(verse.ayahNumber),
              escapeCSV(verse.content),
              escapeCSV(verse.topic?.name || ""),
              escapeCSV(""),
              escapeCSV(""),
            ].join(","),
          );
        }
      });

      const csvContent = [headers.map(escapeCSV).join(","), ...rows].join("\n");

      downloadCSV(csvContent, "quran-verses-export.csv");
    } catch (error) {
      console.error("Qur'an export failed:", error);

      setAlertModal({
        isOpen: true,
        title: "Export Failed",
        message: "Failed to export Qur'an verses.",
        type: "error",
      });
    } finally {
      setExporting("");
    }
  };

  // ==========================================
  // EXPORT HADITH
  // ==========================================

  const exportHadith = async () => {
    try {
      setExporting("hadith");

      const response = await api.get(EXPORT_API);

      const hadiths = response.data.hadiths || [];

      const headers = [
        "Collection",
        "Hadith Number",
        "Content",
        "Topic",
        "Year",
        "Month",
      ];

      const rows = [];

      hadiths.forEach((hadith) => {
        if (hadith.usages && hadith.usages.length > 0) {
          hadith.usages.forEach((usage) => {
            rows.push(
              [
                escapeCSV(hadith.collection),
                escapeCSV(hadith.hadithNumber),
                escapeCSV(hadith.content),
                escapeCSV(hadith.topic?.name || ""),
                escapeCSV(usage.calendarYear?.year || ""),
                escapeCSV(usage.calendarMonth?.name || ""),
              ].join(","),
            );
          });
        } else {
          rows.push(
            [
              escapeCSV(hadith.collection),
              escapeCSV(hadith.hadithNumber),
              escapeCSV(hadith.content),
              escapeCSV(hadith.topic?.name || ""),
              escapeCSV(""),
              escapeCSV(""),
            ].join(","),
          );
        }
      });

      const csvContent = [headers.map(escapeCSV).join(","), ...rows].join("\n");

      downloadCSV(csvContent, "hadith-export.csv");
    } catch (error) {
      console.error("Hadith export failed:", error);

      setAlertModal({
        isOpen: true,
        title: "Export Failed",
        message: "Failed to export Hadith.",
        type: "error",
      });
    } finally {
      setExporting("");
    }
  };

  // ==========================================
  // NORMALIZE CSV HEADER
  // ==========================================

  const normalizeHeader = (header) => {
    return String(header).trim().toLowerCase().replace(/\s+/g, "");
  };

  // ==========================================
  // HANDLE CSV FILE
  // ==========================================

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];

    setImportResult(null);
    setParseError("");
    setParsedRows([]);
    setPreviewRows([]);

    if (!file) {
      setSelectedFile(null);
      return;
    }

    const fileName = file.name.toLowerCase();

    const isCSV = fileName.endsWith(".csv");
    const isExcel = fileName.endsWith(".xlsx");

    if (!isCSV && !isExcel) {
      setParseError("Please select a valid CSV or Excel (.xlsx) file.");
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);

    const processRows = (rows) => {
      const cleanRows = rows
        .map((row) => {
          const normalizedRow = {};

          Object.entries(row).forEach(([key, value]) => {
            normalizedRow[normalizeHeader(key)] =
              typeof value === "string" ? value.trim() : value;
          });

          if (importType === "quran") {
            return {
              type: "quran",
              surahName: normalizedRow.surahname || "",
              surahNumber: normalizedRow.surahnumber || "",
              ayahNumber: normalizedRow.ayahnumber || "",
              content: normalizedRow.content || "",
              topic: normalizedRow.topic || "",
              year: normalizedRow.year || "",
              month: normalizedRow.month || "",
            };
          }

          return {
            type: "hadith",
            collection: normalizedRow.collection || "",
            hadithNumber: normalizedRow.hadithnumber || "",
            content: normalizedRow.content || "",
            topic: normalizedRow.topic || "",
            year: normalizedRow.year || "",
            month: normalizedRow.month || "",
          };
        })
        .filter((row) => {
          if (importType === "quran") {
            return (
              row.surahName || row.surahNumber || row.ayahNumber || row.content
            );
          }

          return row.collection || row.hadithNumber || row.content;
        });

      if (cleanRows.length === 0) {
        setParseError("No valid data rows found.");
        return;
      }

      setParsedRows(cleanRows);
      setPreviewRows(cleanRows);

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          csvPreviewRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        });
      });
    };

    if (isExcel) {
      const reader = new FileReader();

      reader.onload = (e) => {
        const workbook = XLSX.read(e.target.result, {
          type: "array",
        });

        const sheet = workbook.Sheets[workbook.SheetNames[0]];

        const rows = XLSX.utils.sheet_to_json(sheet, {
          defval: "",
        });

        processRows(rows);
      };

      reader.readAsArrayBuffer(file);

      return;
    }

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,

      complete: (results) => {
        if (results.errors.length > 0) {
          console.error("CSV Parse Errors:", results.errors);
        }

        processRows(results.data);
      },

      error: (error) => {
        console.error("CSV Parse Error:", error);

        setParseError("Failed to read CSV file.");
      },
    });
  };

  // ==========================================
  // ADD OCR ROW TO IMPORT PREVIEW
  // ==========================================

  const addOCRRowToImportPreview = (row) => {
    setParsedRows((previousRows) => [...previousRows, row]);

    setPreviewRows((previousRows) => [...previousRows, row]);
  };

  // ==========================================
  // REMOVE ROW FROM IMPORT PREVIEW
  // ==========================================

  const removePreviewRow = (index) => {
    setPreviewRows((previousRows) =>
      previousRows.filter((_, rowIndex) => rowIndex !== index),
    );

    setParsedRows((previousRows) =>
      previousRows.filter((_, rowIndex) => rowIndex !== index),
    );
  };

  // ==========================================
  // CHANGE IMPORT TYPE
  // ==========================================

  const handleImportTypeChange = (type) => {
    setImportType(type);
    setSelectedFile(null);
    setParsedRows([]);
    setPreviewRows([]);
    setImportResult(null);
    setParseError("");
  };

  // ==========================================
  // IMPORT
  // ==========================================

  const handleImport = async () => {
    if (parsedRows.length === 0) {
      setAlertModal({
        isOpen: true,
        title: "No Data to Import",
        message: "Please add at least one row to the import preview first.",
        type: "warning",
      });
      return;
    }

    let progressTimer = null;

    try {
      setImporting(true);
      setImportProgress(10);
      setImportResult(null);

      await new Promise((resolve) => setTimeout(resolve, 200));

      const quranRows = parsedRows.filter((row) => row.type === "quran");

      const hadithRows = parsedRows.filter((row) => row.type === "hadith");

      const requests = [];

      if (quranRows.length > 0) {
        requests.push(
          api.post(QURAN_IMPORT_API, {
            rows: quranRows,
          }),
        );
      }

      if (hadithRows.length > 0) {
        requests.push(
          api.post(HADITH_IMPORT_API, {
            rows: hadithRows,
          }),
        );
      }

      setImportProgress(25);

      let progress = 25;

      progressTimer = setInterval(() => {
        if (progress < 90) {
          progress += 1;
          setImportProgress(progress);
        }
      }, 150);

      const responses = await Promise.all(requests);

      clearInterval(progressTimer);

      setImportProgress(94);

      await new Promise((resolve) => setTimeout(resolve, 400));

      setImportProgress(97);

      await new Promise((resolve) => setTimeout(resolve, 300));

      setImportProgress(100);

      const combinedResult = responses.reduce(
        (result, response) => {
          result.created += response.data.created || 0;

          result.skipped += response.data.skipped || 0;

          result.failed += response.data.failed || 0;

          if (response.data.errors?.length) {
            result.errors.push(...response.data.errors);
          }

          return result;
        },
        {
          created: 0,
          skipped: 0,
          failed: 0,
          errors: [],
        },
      );

      setImportResult(combinedResult);

      setImportProgress(100);

      // Clear preview only when nothing failed
      if (combinedResult.failed === 0) {
        setParsedRows([]);
        setPreviewRows([]);
        setSelectedFile(null);
      }
    } catch (error) {
      if (progressTimer) {
        clearInterval(progressTimer);
      }

      console.error("Import failed:", error);

      setImportProgress(0);

      setAlertModal({
        isOpen: true,
        title: "Import Failed",
        message: error.response?.data?.message || "Failed to import data.",
        type: "error",
      });
    } finally {
      setImporting(false);
    }
  };

  // ==========================================
  // CLEAR IMPORT
  // ==========================================

  const clearImport = () => {
    setSelectedFile(null);
    setParsedRows([]);
    setPreviewRows([]);
    setImportResult(null);
    setParseError("");
  };

  return (
    <div className="space-y-8 pb-4">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Import & Export</h1>

        <p className="mt-2 text-gray-500">
          Import bulk calendar content and export your Qur'an and Hadith
          database.
        </p>
      </div>

      {/* ======================================
          EXPORT
      ====================================== */}

      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-green-50 p-3 text-green-700">
            <Download size={22} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-gray-900">Export Data</h2>

            <p className="mt-1 text-sm text-gray-500">
              Download your existing database as CSV files.
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Qur'an */}
          <div className="rounded-xl border border-gray-200 p-4 sm:p-5">
            <div className="flex items-center gap-3">
              <BookOpen size={22} className="text-green-700" />

              <h3 className="font-semibold text-gray-900">Qur'an Verses</h3>
            </div>

            <p className="mt-3 text-sm leading-6 text-gray-500">
              Export verses with reference, Gujarati content, topic, month and
              year usage.
            </p>

            <button
              onClick={exportQuran}
              disabled={exporting !== ""}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-green-700 px-4 py-3 text-sm font-medium text-white transition-all duration-200 hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50 active:scale-[0.98]"
            >
              {exporting === "quran" ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <FileSpreadsheet size={17} />
              )}

              {exporting === "quran" ? "Exporting..." : "Export Qur'an CSV"}
            </button>
          </div>

          {/* Hadith */}
          <div className="rounded-xl border border-gray-200 p-4 sm:p-5">
            <div className="flex items-center gap-3">
              <Library size={22} className="text-green-700" />

              <h3 className="font-semibold text-gray-900">Hadith</h3>
            </div>

            <p className="mt-3 text-sm leading-6 text-gray-500">
              Export Hadith with collection, reference, Gujarati content, topic,
              month and year usage.
            </p>

            <button
              onClick={exportHadith}
              disabled={exporting !== ""}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-green-700 px-4 py-3 text-sm font-medium text-white transition-all duration-200 hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50 active:scale-[0.98]"
            >
              {exporting === "hadith" ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <FileSpreadsheet size={17} />
              )}

              {exporting === "hadith" ? "Exporting..." : "Export Hadith CSV"}
            </button>
          </div>
        </div>
      </div>

      {/* ======================================
          IMPORT
      ====================================== */}

      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-green-50 p-3 text-green-700">
            <Upload size={22} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-gray-900">Import Data</h2>

            <p className="mt-1 text-sm text-gray-500">
              Bulk import Qur'an and Hadith calendar data from CSV files.
            </p>
          </div>
        </div>

        {/* Type Selection */}
        <div className="mt-6">
          <label className="text-sm font-medium text-gray-700">
            Select Import Type
          </label>

          <div className="mt-3 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleImportTypeChange("quran")}
              className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-medium transition-all duration-200 active:scale-[0.98] ${
                importType === "quran"
                  ? "border-green-700 bg-green-50 text-green-700"
                  : "border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              <BookOpen size={18} />
              Qur'an Verses
            </button>

            <button
              type="button"
              onClick={() => handleImportTypeChange("hadith")}
              className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-medium transition-all duration-200 active:scale-[0.98] ${
                importType === "hadith"
                  ? "border-green-700 bg-green-50 text-green-700"
                  : "border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              <Library size={18} />
              Hadith
            </button>
          </div>
        </div>

        {/* File Upload */}
        <div className="mt-6 rounded-lg border border-dashed border-gray-300 bg-gray-50 p-5 text-center sm:p-8">
          <Upload size={32} className="mx-auto text-gray-400" />

          <p className="mt-3 font-medium text-gray-700">
            Select CSV or Excel File
          </p>

          <p className="mt-1 text-sm text-gray-500">
            Upload a CSV (.csv) or Excel (.xlsx) file containing{" "}
            {importType === "quran" ? "Qur'an verses" : "Hadith"}.
          </p>

          <label className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-medium text-green-700 shadow-sm ring-1 ring-gray-200 hover:bg-gray-50">
            <FileSpreadsheet size={17} />
            Choose CSV
            <input
              type="file"
              accept=".csv,.xlsx"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        </div>

        <OCRImport onAddToPreview={addOCRRowToImportPreview} />

        {/* Selected File */}
        {selectedFile && (
          <div className="mt-4 flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <FileSpreadsheet size={20} className="text-green-700" />

              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-gray-700">
                  {selectedFile.name}
                </p>

                <p className="mt-1 text-xs text-gray-400">
                  {parsedRows.length} data row
                  {parsedRows.length !== 1 ? "s" : ""} detected
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={clearImport}
              className="self-end rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600 sm:self-auto"
            >
              <X size={18} />
            </button>
          </div>
        )}

        {/* Parse Error */}
        {parseError && (
          <div className="mt-4 flex items-start gap-3 rounded-lg bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />

            {parseError}
          </div>
        )}

        {/* Preview */}
        {previewRows.length > 0 && (
          <div ref={csvPreviewRef} className="mt-6 scroll-mt-6">
            {/* Preview Header */}
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="font-semibold text-gray-900">Import Preview</h3>

              <span className="text-xs text-gray-500">
                Showing all {previewRows.length} rows
              </span>
            </div>

            {/* =========================
                MOBILE PREVIEW
            ========================= */}
            <div className="mt-3 max-h-[600px] space-y-3 overflow-y-auto pr-1 md:hidden scroll-area">
              {previewRows.map((row, index) => (
                <div
                  key={index}
                  className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                        {row.type === "quran" ? "Qur'an Verse" : "Hadith"}
                      </p>

                      {row.type === "quran" ? (
                        <>
                          <p className="mt-1 font-semibold text-gray-900">
                            {row.surahName || "-"}
                          </p>

                          <p className="mt-1 text-sm font-medium text-green-700">
                            {row.surahNumber || "-"}:{row.ayahNumber || "-"}
                          </p>
                        </>
                      ) : (
                        <>
                          <p className="mt-1 font-semibold text-gray-900">
                            {row.collection || "-"}
                          </p>

                          <p className="mt-1 text-sm font-medium text-green-700">
                            Hadith {row.hadithNumber || "-"}
                          </p>
                        </>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => removePreviewRow(index)}
                      className="shrink-0 rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600"
                      title="Remove row"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  <div className="mt-4 space-y-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                        Topic
                      </p>

                      <p className="mt-1 text-sm text-gray-700">
                        {row.topic || "-"}
                      </p>
                    </div>

                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">
                        Content
                      </p>

                      <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-gray-700">
                        {row.content || "-"}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                          Year
                        </p>

                        <p className="mt-1 text-sm text-gray-700">
                          {row.year || "-"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                          Month
                        </p>

                        <p className="mt-1 text-sm text-gray-700">
                          {row.month || "-"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* =========================
                DESKTOP PREVIEW
            ========================= */}
            <div className="mt-3 hidden overflow-hidden rounded-lg border border-gray-200 md:block">
              <div className="max-h-[500px] overflow-auto">
                <table className="w-full min-w-[900px] text-left text-sm">
                  <thead className="sticky top-0 z-10 bg-gray-50 text-xs uppercase text-gray-500">
                    <tr>
                      <th className="px-4 py-3">Type</th>

                      <th className="px-4 py-3">Reference</th>

                      <th className="px-4 py-3">Topic</th>

                      <th className="px-4 py-3">Content</th>

                      <th className="px-4 py-3">Year</th>

                      <th className="px-4 py-3">Month</th>

                      <th className="px-4 py-3 text-center">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {previewRows.map((row, index) => (
                      <tr key={index}>
                        <td className="px-4 py-3 font-medium">
                          {row.type === "quran" ? "Qur'an" : "Hadith"}
                        </td>

                        <td className="px-4 py-3">
                          {row.type === "quran"
                            ? `${row.surahName || "-"} ${
                                row.surahNumber || "-"
                              }:${row.ayahNumber || "-"}`
                            : `${row.collection || "-"} · ${
                                row.hadithNumber || "-"
                              }`}
                        </td>

                        <td className="px-4 py-3">{row.topic || "-"}</td>

                        <td className="max-w-lg whitespace-pre-wrap break-words px-4 py-3">
                          {row.content || "-"}
                        </td>

                        <td className="px-4 py-3">{row.year || "-"}</td>

                        <td className="px-4 py-3">{row.month || "-"}</td>

                        <td className="px-4 py-3 text-center">
                          <button
                            type="button"
                            onClick={() => removePreviewRow(index)}
                            className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600"
                            title="Remove row"
                          >
                            <X size={18} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {importing && (
              <div className="mt-5 rounded-xl border border-green-100 bg-green-50 p-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-green-800">
                    Importing data...
                  </span>

                  <span className="text-sm font-semibold text-green-700">
                    {importProgress}%
                  </span>
                </div>

                <div className="mt-3 h-2 overflow-hidden rounded-full bg-white">
                  <div
                    className="h-full rounded-full bg-green-700 transition-all duration-500"
                    style={{ width: `${importProgress}%` }}
                  />
                </div>

                <p className="mt-2 text-xs text-gray-500">
                  Please wait while your data is being imported.
                </p>
              </div>
            )}

            {/* Import */}
            <button
              onClick={handleImport}
              disabled={importing}
              className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-green-700 px-5 py-3 text-sm font-medium text-white transition-all hover:bg-green-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {importing ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Upload size={18} />
              )}

              {importing ? "Importing..." : `Import ${parsedRows.length} Rows`}
            </button>
          </div>
        )}

        {/* Import Result */}
        {importResult && (
          <div className="mt-6 rounded-xl border border-green-200 bg-green-50 p-5">
            <div className="flex items-center gap-2">
              <CheckCircle size={20} className="text-green-700" />

              <h3 className="font-semibold text-green-800">Import Completed</h3>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-lg bg-white p-3 text-center">
                <p className="text-2xl font-bold text-green-700">
                  {importResult.created || 0}
                </p>

                <p className="mt-1 text-xs text-gray-500">Created</p>
              </div>

              <div className="rounded-lg bg-white p-3 text-center">
                <p className="text-2xl font-bold text-gray-700">
                  {importResult.skipped || 0}
                </p>

                <p className="mt-1 text-xs text-gray-500">Skipped</p>
              </div>

              <div className="rounded-lg bg-white p-3 text-center">
                <p className="text-2xl font-bold text-red-600">
                  {importResult.failed || 0}
                </p>

                <p className="mt-1 text-xs text-gray-500">Failed</p>
              </div>
            </div>

            {importResult.errors?.length > 0 && (
              <div className="mt-4 rounded-lg bg-white p-4">
                <p className="text-sm font-semibold text-red-600">
                  Import Errors
                </p>

                <div className="mt-2 max-h-40 space-y-2 overflow-y-auto">
                  {importResult.errors.map((error, index) => (
                    <p key={index} className="text-xs text-gray-600">
                      Row {error.row}: {error.message}
                    </p>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
      <AlertModal
        isOpen={alertModal.isOpen}
        onClose={() =>
          setAlertModal((prev) => ({
            ...prev,
            isOpen: false,
          }))
        }
        title={alertModal.title}
        message={alertModal.message}
        type={alertModal.type}
      />
    </div>
  );
}

export default ImportExport;
