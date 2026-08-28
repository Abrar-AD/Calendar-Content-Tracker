import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../utils/api";
import AlertModal from "../components/AlertModal";

import {
  Library,
  ArrowLeft,
  BookOpen,
  Search,
  ScrollText,
  Loader2,
  CalendarDays,
  Pencil,
  Trash2,
} from "lucide-react";

const API_URL = "/api/topics";

function TopicDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [topic, setTopic] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showUnusedOnly, setShowUnusedOnly] = useState(false);
  const [alertModal, setAlertModal] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: "info",
  });

  const [deleteAction, setDeleteAction] = useState(null);

  const editQuran = (id) => {
    navigate(`/quran-verses?edit=${id}&from=/topics/${topic.id}`);
  };

  const editHadith = (id) => {
    navigate(`/hadith?edit=${id}&from=/topics/${topic.id}`);
  };

  const deleteQuran = async () => {
    if (!deleteAction?.type || !deleteAction?.id) return;

    try {
      await api.delete(`/api/quran-verses/${deleteAction.id}`);

      setDeleteAction(null);

      setAlertModal({
        isOpen: true,
        title: "Verse Deleted",
        message: "Qur'an verse deleted successfully.",
        type: "success",
      });

      fetchTopic();
    } catch (error) {
      console.error(error);

      setDeleteAction(null);

      setAlertModal({
        isOpen: true,
        title: "Delete Failed",
        message: error.response?.data?.message || "Failed to delete verse.",
        type: "error",
      });
    }
  };

  const deleteHadith = async () => {
    if (!deleteAction?.type || !deleteAction?.id) return;

    try {
      await api.delete(`/api/hadith/${deleteAction.id}`);

      setDeleteAction(null);

      setAlertModal({
        isOpen: true,
        title: "Hadith Deleted",
        message: "Hadith deleted successfully.",
        type: "success",
      });

      fetchTopic();
    } catch (error) {
      console.error(error);

      setDeleteAction(null);

      setAlertModal({
        isOpen: true,
        title: "Delete Failed",
        message: error.response?.data?.message || "Failed to delete Hadith.",
        type: "error",
      });
    }
  };

  useEffect(() => {
    fetchTopic();
  }, [id]);

  const fetchTopic = async () => {
    try {
      setLoading(true);

      const response = await api.get(`${API_URL}/${id}`);

      setTopic(response.data);
    } catch (error) {
      console.error(error);
      setAlertModal({
        isOpen: true,
        title: "Failed to Load",
        message: "Failed to load topic.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredQuran = topic
    ? topic.quranVerses.filter((verse) => {
        if (showUnusedOnly && verse.usages.length > 0) {
          return false;
        }

        const search = searchTerm.toLowerCase();

        return (
          verse.surahName.toLowerCase().includes(search) ||
          `${verse.surahNumber}:${verse.ayahNumber}`.includes(search) ||
          verse.content.toLowerCase().includes(search) ||
          verse.usages.some(
            (usage) =>
              String(usage.calendarYear?.year || "").includes(search) ||
              (usage.calendarMonth?.name || "").toLowerCase().includes(search),
          )
        );
      })
    : [];

  const filteredHadith = topic
    ? topic.hadiths.filter((hadith) => {
        if (showUnusedOnly && hadith.usages.length > 0) {
          return false;
        }

        const search = searchTerm.toLowerCase();

        return (
          hadith.collection.toLowerCase().includes(search) ||
          hadith.hadithNumber.toLowerCase().includes(search) ||
          hadith.content.toLowerCase().includes(search) ||
          hadith.usages.some(
            (usage) =>
              String(usage.calendarYear?.year || "").includes(search) ||
              (usage.calendarMonth?.name || "").toLowerCase().includes(search),
          )
        );
      })
    : [];

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 size={34} className="animate-spin text-green-700" />
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-8">
      <button
        onClick={() => navigate("/topics")}
        className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-green-700 hover:scale-[1.02] cursor-pointer
active:scale-[0.98]
transition-all
duration-200
disabled:opacity-50
disabled:cursor-not-allowed"
      >
        <ArrowLeft size={18} />
        Back to Topics
      </button>

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h1 className="text-3xl font-bold text-gray-900">{topic.name}</h1>

        <p className="mt-3 text-gray-500">
          {topic.description || "No description available."}
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-green-100 bg-green-50 p-5">
            <div className="flex items-center gap-3">
              <BookOpen size={22} className="text-green-700" />

              <div>
                <p className="text-sm text-gray-500">Qur'an Verses</p>

                <h3 className="text-2xl font-bold text-green-700">
                  {filteredQuran.length}
                </h3>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-green-100 bg-green-50 p-5">
            <div className="flex items-center gap-3">
              <Library size={22} className="text-green-700" />

              <div>
                <p className="text-sm text-gray-500">Hadith</p>

                <h3 className="text-2xl font-bold text-green-700">
                  {filteredHadith.length}
                </h3>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="relative max-w-xl">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            placeholder="Search by reference, content, year or month..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-lg border border-gray-300 py-3 pl-11 pr-4 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
          />
        </div>

        <div className="mt-4 flex gap-2">
          <button
            onClick={() => setShowUnusedOnly(false)}
            className={`rounded-lg border px-4 py-2 text-sm font-medium transition ${
              !showUnusedOnly
                ? "bg-green-700 text-white"
                : "border border-gray-300 bg-white text-gray-600 hover:bg-gray-50"
            }`}
          >
            All
          </button>

          <button
            onClick={() => setShowUnusedOnly(true)}
            className={`rounded-lg border px-4 py-2 text-sm font-medium transition ${
              showUnusedOnly
                ? "bg-yellow-500 text-white"
                : "border border-gray-300 bg-white text-gray-600 hover:bg-gray-50"
            }`}
          >
            Unused
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 px-6 py-4">
          <h2 className="text-xl font-bold text-gray-900">
            Qur'an Verses ({filteredQuran.length})
          </h2>
        </div>

        {filteredQuran.length === 0 ? (
          <div className="p-10 text-center text-gray-500">
            No Qur'an verses available for this topic.
          </div>
        ) : (
          <>
            <div className="md:hidden space-y-4 p-4 max-h-[650px] overflow-y-auto scroll-area">
              {filteredQuran.map((verse) => (
                <div
                  key={verse.id}
                  className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
                >
                  {/* Reference */}
                  <div className="border-b border-gray-100 pb-3">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Reference
                    </p>

                    <div className="mt-2 flex items-center gap-2">
                      <BookOpen size={18} className="text-green-700" />

                      <div>
                        <p className="font-semibold text-gray-900">
                          {verse.surahNumber}:{verse.ayahNumber}
                        </p>

                        <p className="text-sm text-gray-500">
                          {verse.surahName}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Content */}

                  <div className="border-b border-gray-100 py-3">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Content
                    </p>

                    <p className="text-sm leading-6 text-gray-700">
                      {verse.content}
                    </p>
                  </div>

                  {/* Used In */}

                  <div className="border-b border-gray-100 py-3">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Used In
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {verse.usages.length > 0 ? (
                        verse.usages.map((usage) => (
                          <span
                            key={usage.id}
                            className="rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-600"
                          >
                            {usage.calendarMonth
                              ? `${usage.calendarMonth.name} ${usage.calendarYear.year}`
                              : usage.calendarYear.year}
                          </span>
                        ))
                      ) : (
                        <span className="rounded-md bg-yellow-50 px-2 py-1 text-xs text-yellow-700">
                          Unused
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}

                  <div className="flex justify-end gap-2 pt-3">
                    <button
                      onClick={() => editQuran(verse.id)}
                      className="rounded-lg border border-gray-200 p-2 hover:bg-green-50 hover:text-green-700"
                    >
                      <Pencil size={18} />
                    </button>

                    <button
                      onClick={() =>
                        setDeleteAction({
                          type: "quran",
                          id: verse.id,
                        })
                      }
                      className="rounded-lg border border-gray-200 p-2 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block max-h-[400px] overflow-auto scroll-area">
              <table className="w-full text-left">
                <thead className="sticky top-0 z-10 border-b border-gray-200 bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-xs font-semibold uppercase text-gray-500">
                      Reference
                    </th>

                    <th className="px-6 py-4 text-xs font-semibold uppercase text-gray-500">
                      Content
                    </th>

                    <th className="px-6 py-4 text-xs font-semibold uppercase text-gray-500">
                      Used In
                    </th>

                    <th className="px-6 py-4 text-xs font-semibold uppercase text-gray-500">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredQuran.map((verse) => (
                    <tr key={verse.id} className="hover:bg-gray-50">
                      {/* Reference */}
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="rounded-lg bg-green-50 p-2 text-green-700">
                            <BookOpen size={18} />
                          </div>

                          <div>
                            <p className="font-semibold text-gray-900">
                              {verse.surahNumber}:{verse.ayahNumber}
                            </p>

                            <p className="text-xs text-gray-500">
                              {verse.surahName}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Content */}
                      <td className="max-w-md px-6 py-5">
                        <p className="text-sm leading-6 text-gray-600">
                          {verse.content}
                        </p>
                      </td>

                      {/* Used In */}
                      <td className="px-6 py-5">
                        <div className="flex flex-wrap gap-2">
                          {verse.usages.length > 0 ? (
                            verse.usages.map((usage) => (
                              <span
                                key={usage.id}
                                className="flex items-center gap-1 rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-600"
                              >
                                <CalendarDays size={12} />

                                {usage.calendarMonth
                                  ? `${usage.calendarMonth.name} ${usage.calendarYear.year}`
                                  : usage.calendarYear.year}
                              </span>
                            ))
                          ) : (
                            <span className="rounded-md bg-yellow-50 px-2 py-1 text-xs text-yellow-700">
                              Unused
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-5">
                        <div className="flex gap-2">
                          <button
                            onClick={() => editQuran(verse.id)}
                            className="rounded-lg p-2 text-gray-400 hover:bg-green-50 hover:text-green-700 transition-all duration-200 cursor-pointer"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            onClick={() =>
                              setDeleteAction({
                                type: "quran",
                                id: verse.id,
                              })
                            }
                            className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600 transition-all duration-200 cursor-pointer"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredQuran.length === 0 && (
                <div className="p-12 text-center">
                  <BookOpen size={40} className="mx-auto text-gray-300" />

                  <h3 className="mt-4 font-semibold text-gray-700">
                    No Qur'an verses found
                  </h3>

                  <p className="mt-2 text-sm text-gray-500">
                    No verses match the current filter.
                  </p>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 px-6 py-4">
          <h2 className="text-xl font-bold text-gray-900">
            Hadith ({filteredHadith.length})
          </h2>
        </div>

        {filteredHadith.length === 0 ? (
          <div className="p-10 text-center text-gray-500">
            No Hadith available for this topic.
          </div>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="md:hidden space-y-4 p-4 max-h-[650px] overflow-y-auto scroll-area">
              {filteredHadith.map((hadith) => (
                <div
                  key={hadith.id}
                  className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
                >
                  {/* Reference */}
                  <div className="border-b border-gray-100 pb-3">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Reference
                    </p>

                    <div className="mt-2 flex items-center gap-2">
                      <Library size={18} className="text-green-700" />

                      <div>
                        <p className="font-semibold text-gray-900">
                          {hadith.collection}
                        </p>

                        <p className="text-sm text-gray-500">
                          Hadith {hadith.hadithNumber}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="border-b border-gray-100 py-3">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Content
                    </p>

                    <p className="text-sm leading-6 text-gray-700">
                      {hadith.content}
                    </p>
                  </div>

                  {/* Used In */}
                  <div className="border-b border-gray-100 py-3">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Used In
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {hadith.usages.length > 0 ? (
                        hadith.usages.map((usage) => (
                          <span
                            key={usage.id}
                            className="rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-600"
                          >
                            {usage.calendarMonth
                              ? `${usage.calendarMonth.name} ${usage.calendarYear.year}`
                              : usage.calendarYear.year}
                          </span>
                        ))
                      ) : (
                        <span className="rounded-md bg-yellow-50 px-2 py-1 text-xs text-yellow-700">
                          Unused
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex justify-end gap-2 pt-3">
                    <button
                      onClick={() => editHadith(hadith.id)}
                      className="rounded-lg border border-gray-200 p-2 hover:bg-green-50 hover:text-green-700"
                    >
                      <Pencil size={18} />
                    </button>

                    <button
                      onClick={() =>
                        setDeleteAction({
                          type: "hadith",
                          id: hadith.id,
                        })
                      }
                      className="rounded-lg border border-gray-200 p-2 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block max-h-[400px] overflow-auto scroll-area">
              <table className="w-full text-left">
                <thead className="sticky top-0 z-10 border-b border-gray-200 bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-xs font-semibold uppercase text-gray-500">
                      Reference
                    </th>

                    <th className="px-6 py-4 text-xs font-semibold uppercase text-gray-500">
                      Content
                    </th>

                    <th className="px-6 py-4 text-xs font-semibold uppercase text-gray-500">
                      Used In
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase text-gray-500">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredHadith.map((hadith) => (
                    <tr key={hadith.id}>
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="rounded-lg bg-green-50 p-2 text-green-700">
                            <Library size={18} />
                          </div>

                          <div>
                            <p className="font-semibold text-gray-900">
                              {hadith.collection}
                            </p>

                            <p className="text-xs text-gray-500">
                              Hadith {hadith.hadithNumber}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="max-w-lg px-6 py-5">
                        <p className="text-sm leading-6 text-gray-600">
                          {hadith.content}
                        </p>
                      </td>

                      <td className="px-6 py-5">
                        <div className="flex flex-wrap gap-2">
                          {hadith.usages.length > 0 ? (
                            hadith.usages.map((usage) => (
                              <span
                                key={usage.id}
                                className="flex items-center gap-1 rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-600"
                              >
                                <CalendarDays size={12} />

                                {usage.calendarMonth
                                  ? `${usage.calendarMonth.name} ${usage.calendarYear.year}`
                                  : usage.calendarYear.year}
                              </span>
                            ))
                          ) : (
                            <span className="rounded-md bg-yellow-50 px-2 py-1 text-xs text-yellow-700">
                              Unused
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex gap-2">
                          <button
                            onClick={() => editHadith(hadith.id)}
                            className="rounded-lg p-2 text-gray-400 hover:bg-green-50 hover:text-green-700 transition-all duration-200 cursor-pointer"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            onClick={() =>
                              setDeleteAction({
                                type: "hadith",
                                id: hadith.id,
                              })
                            }
                            className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600 transition-all duration-200 cursor-pointer"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Delete Confirmation */}
      <AlertModal
        isOpen={Boolean(deleteAction)}
        onClose={() => setDeleteAction(null)}
        onConfirm={() => {
          if (deleteAction?.type === "quran") {
            deleteQuran();
          }

          if (deleteAction?.type === "hadith") {
            deleteHadith();
          }
        }}
        title={
          deleteAction?.type === "quran"
            ? "Delete Qur'an Verse?"
            : "Delete Hadith?"
        }
        message={
          deleteAction?.type === "quran"
            ? "Are you sure you want to delete this Qur'an verse? This action cannot be undone."
            : "Are you sure you want to delete this Hadith? This action cannot be undone."
        }
        type="warning"
        confirmText="Delete"
      />

      {/* General Alert */}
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

export default TopicDetails;
