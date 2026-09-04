import { useEffect, useState } from "react";
import api from "../utils/api";
import { AnimatePresence, motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import AlertModal from "../components/AlertModal";
import {
  CalendarDays,
  Plus,
  BookOpen,
  Library,
  Trash2,
  Eye,
  X,
  Loader2,
  Search,
} from "lucide-react";

const API_URL = "/api/calendar-years";

function CalendarYears() {
  const [years, setYears] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [newYear, setNewYear] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [alertModal, setAlertModal] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: "info",
  });
  const [deleteId, setDeleteId] = useState(null);
  const navigate = useNavigate();

  // Fetch years from backend
  const fetchYears = async () => {
    try {
      setLoading(true);

      const response = await api.get(API_URL);

      setYears(response.data);
    } catch (error) {
      console.error("Failed to fetch years:", error);
      setAlertModal({
        isOpen: true,
        title: "Failed to Load",
        message: "Failed to load calendar years.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchYears();
  }, []);

  useEffect(() => {
    if (showModal) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }

    return () => {
      document.body.style.overflow = "auto";
    };
  }, [showModal]);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape" && showModal && !saving) {
        setShowModal(false);
      }
    };

    window.addEventListener("keydown", handleEsc);

    return () => {
      window.removeEventListener("keydown", handleEsc);
    };
  }, [showModal, saving]);

  const filteredYears = years.filter((item) =>
    String(item.year).includes(searchTerm.trim()),
  );

  // Add Year
  const handleAddYear = async (e) => {
    e.preventDefault();

    if (!newYear) {
      setAlertModal({
        isOpen: true,
        title: "Year Required",
        message: "Please enter a year.",
        type: "warning",
      });
      return;
    }

    try {
      setSaving(true);

      await api.post(API_URL, {
        year: Number(newYear),
      });

      setNewYear("");
      setShowModal(false);

      // Fetch updated data
      await fetchYears();

      setAlertModal({
        isOpen: true,
        title: "Year Added",
        message: "Calendar year added successfully.",
        type: "success",
      });
    } catch (error) {
      console.error("Failed to add year:", error);

      setAlertModal({
        isOpen: true,
        title: "Failed to Add Year",
        message:
          error.response?.data?.message || "Failed to add calendar year.",
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  // Delete Year
  const handleDelete = async () => {
    if (!deleteId) {
      return;
    }

    try {
      await api.delete(`${API_URL}/${deleteId}`);

      setYears((currentYears) =>
        currentYears.filter((item) => item.id !== deleteId),
      );

      setDeleteId(null);

      setAlertModal({
        isOpen: true,
        title: "Year Deleted",
        message: "Calendar year deleted successfully.",
        type: "success",
      });
    } catch (error) {
      console.error("Failed to delete year:", error);

      setDeleteId(null);

      setAlertModal({
        isOpen: true,
        title: "Delete Failed",
        message:
          error.response?.data?.message || "Failed to delete calendar year.",
        type: "error",
      });
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Calendar Years</h1>

          <p className="mt-2 text-gray-500">
            Manage calendar years and track content usage.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="flex items-center justify-center gap-2 rounded-lg bg-green-700 px-5 py-3 text-sm font-medium text-white transition hover:bg-green-800 hover:scale-[1.02] cursor-pointer active:scale-[0.98]
transition-all
duration-200
disabled:opacity-50
disabled:cursor-not-allowed"
        >
          <Plus size={18} />
          Add Year
        </button>
      </div>

      {/* Search */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="relative max-w-md">
          <Search
            size={19}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            placeholder="Search Calendar Year..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-lg border border-gray-300 py-3 pl-11 pr-4 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
          />
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={32} className="animate-spin text-green-700" />

          <span className="ml-3 text-gray-500">Loading calendar years...</span>
        </div>
      )}

      {/* Empty State */}
      {!loading && years.length === 0 && (
        <div className="rounded-xl border border-gray-200 bg-white p-12 text-center shadow-sm">
          <CalendarDays size={45} className="mx-auto text-gray-300" />

          <h2 className="mt-4 text-lg font-semibold text-gray-700">
            No Calendar Years
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Add your first calendar year to get started.
          </p>
        </div>
      )}

      {/* Years Grid */}
      {!loading && years.length > 0 && (
        <div className="scroll-area h-[calc(100dvh-260px)] overflow-y-auto px-1 pt-2 pb-3">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3 pb-2">
            {filteredYears.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:border-green-300 hover:shadow-lg"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-50 text-green-700">
                      <CalendarDays size={24} />
                    </div>

                    <div>
                      <p className="text-sm text-gray-500">Calendar Year</p>

                      <h2 className="text-2xl font-bold text-gray-900">
                        {item.year}
                      </h2>
                    </div>
                  </div>

                  <button
                    onClick={() => setDeleteId(item.id)}
                    className="rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-600 hover:scale-[1.02] active:scale-[0.98] cursor-pointer
transition-all
duration-200
disabled:opacity-50
disabled:cursor-not-allowed"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>

                {/* Stats */}
                <div className="mt-6 grid grid-cols-2 gap-4">
                  <div className="rounded-lg bg-gray-50 p-4">
                    <div className="flex items-center gap-2 text-gray-500">
                      <BookOpen size={17} />

                      <span className="text-sm">Qur'an Verses</span>
                    </div>

                    <p className="mt-2 text-xl font-bold text-gray-900">
                      {item._count?.quranUsages || 0}
                    </p>
                  </div>

                  <div className="rounded-lg bg-gray-50 p-4">
                    <div className="flex items-center gap-2 text-gray-500">
                      <Library size={17} />

                      <span className="text-sm">Hadith</span>
                    </div>

                    <p className="mt-2 text-xl font-bold text-gray-900">
                      {item._count?.hadithUsages || 0}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => navigate(`/calendar-years/${item.id}`)}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg border border-gray-200 py-2.5 text-sm font-medium text-gray-700 transition hover:border-green-300 hover:bg-green-50 hover:text-green-700 hover:scale-[1.02] active:scale-[0.98]
transition-all
duration-200
disabled:opacity-50
disabled:cursor-not-allowed cursor-pointer"
                >
                  <Eye size={17} />
                  View Year Details
                </button>
              </div>
            ))}
            {filteredYears.length === 0 && (
              <div className="col-span-full py-12 text-center">
                <Search size={40} className="mx-auto text-gray-300" />

                <p className="mt-3 font-semibold text-gray-700">
                  No calendar year found
                </p>

                <p className="mt-1 text-sm text-gray-500">
                  Try searching for another year.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add Year Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            onClick={() => !saving && setShowModal(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4"
          >
            <motion.div
              initial={{
                opacity: 0,
                scale: 0.95,
                y: 25,
              }}
              animate={{
                opacity: 1,
                scale: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
                scale: 0.96,
                y: 10,
              }}
              transition={{
                type: "spring",
                stiffness: 320,
                damping: 28,
              }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Add Calendar Year
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Create a new year for calendar content.
                  </p>
                </div>

                <button
                  onClick={() => setShowModal(false)}
                  className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:scale-[1.02] active:scale-[0.98]
transition-all
duration-200
disabled:opacity-50
disabled:cursor-not-allowed cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleAddYear} className="mt-6">
                <label className="text-sm font-medium text-gray-700">
                  Year
                </label>

                <input
                  type="number"
                  placeholder="Example: 2026"
                  value={newYear}
                  onChange={(e) => setNewYear(e.target.value)}
                  className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />

                <div className="mt-6 flex justify-end gap-3">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => setShowModal(false)}
                    className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:scale-[1.02] active:scale-[0.98]
transition-all
duration-200
disabled:opacity-50
disabled:cursor-not-allowed cursor-pointer"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center gap-2 rounded-lg bg-green-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-green-800 disabled:opacity-60 hover:scale-[1.02] active:scale-[0.98]
transition-all
duration-200
disabled:opacity-50
disabled:cursor-not-allowed cursor-pointer"
                  >
                    {saving && <Loader2 size={16} className="animate-spin" />}

                    {saving ? "Adding..." : "Add Year"}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AlertModal
        isOpen={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Calendar Year?"
        message="Are you sure you want to delete this calendar year? This action cannot be undone."
        type="warning"
        confirmText="Delete"
      />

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

export default CalendarYears;
