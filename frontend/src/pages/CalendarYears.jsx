import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  CalendarDays,
  Plus,
  BookOpen,
  Library,
  Trash2,
  Eye,
  X,
  Loader2,
} from "lucide-react";

const API_URL = "http://localhost:5000/api/calendar-years";

function CalendarYears() {
  const [years, setYears] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [newYear, setNewYear] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  // Fetch years from backend
  const fetchYears = async () => {
    try {
      setLoading(true);

      const response = await axios.get(API_URL);

      setYears(response.data);
    } catch (error) {
      console.error("Failed to fetch years:", error);
      alert("Failed to load calendar years.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchYears();
  }, []);

  // Add Year
  const handleAddYear = async (e) => {
    e.preventDefault();

    if (!newYear) {
      alert("Please enter a year.");
      return;
    }

    try {
      setSaving(true);

      await axios.post(API_URL, {
        year: Number(newYear),
      });

      setNewYear("");
      setShowModal(false);

      // Fetch updated data
      await fetchYears();
    } catch (error) {
      console.error("Failed to add year:", error);

      alert(error.response?.data?.message || "Failed to add calendar year.");
    } finally {
      setSaving(false);
    }
  };

  // Delete Year
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this calendar year?",
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(`${API_URL}/${id}`);

      setYears((currentYears) => currentYears.filter((item) => item.id !== id));
    } catch (error) {
      console.error("Failed to delete year:", error);

      alert("Failed to delete calendar year.");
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
          className="flex items-center justify-center gap-2 rounded-lg bg-green-700 px-5 py-3 text-sm font-medium text-white transition hover:bg-green-800"
        >
          <Plus size={18} />
          Add Year
        </button>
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
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {years.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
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
                  onClick={() => handleDelete(item.id)}
                  className="rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-600"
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
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg border border-gray-200 py-2.5 text-sm font-medium text-gray-700 transition hover:border-green-300 hover:bg-green-50 hover:text-green-700"
              >
                <Eye size={17} />
                View Year Details
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Add Year Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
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
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddYear} className="mt-6">
              <label className="text-sm font-medium text-gray-700">Year</label>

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
                  className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 rounded-lg bg-green-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-green-800 disabled:opacity-60"
                >
                  {saving && <Loader2 size={16} className="animate-spin" />}

                  {saving ? "Adding..." : "Add Year"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default CalendarYears;
