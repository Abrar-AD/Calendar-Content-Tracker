import { useEffect, useState } from "react";
import api from "../utils/api";
import { AnimatePresence, motion } from "framer-motion";
import StatusBadge from "../components/StatusBadge";
import { useSearchParams, useNavigate } from "react-router-dom";
import AlertModal from "../components/AlertModal";
import {
  Plus,
  Search,
  Library,
  Pencil,
  Trash2,
  X,
  CalendarDays,
  Loader2,
  ChevronDown,
  Check,
} from "lucide-react";

const HADITH_API = "/api/hadith";
const TOPICS_API = "/api/topics";
const YEARS_API = "/api/calendar-years";

const getEmptyForm = () => ({
  collection: "",
  hadithNumber: "",
  content: "",
  topicId: "",
  calendarUsages: [],
});

function Hadith() {
  const [hadiths, setHadiths] = useState([]);
  const [topics, setTopics] = useState([]);
  const [showTopicPicker, setShowTopicPicker] = useState(false);
  const [years, setYears] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingHadith, setEditingHadith] = useState(null);

  const [form, setForm] = useState(getEmptyForm());

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [alertModal, setAlertModal] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: "info",
  });

  const [deleteId, setDeleteId] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const [viewMode, setViewMode] = useState("all");
  const navigate = useNavigate();
  // Fetch Hadith, Topics and Calendar Years
  const fetchData = async () => {
    try {
      setLoading(true);

      const [hadithResponse, topicsResponse, yearsResponse] = await Promise.all(
        [api.get(HADITH_API), api.get(TOPICS_API), api.get(YEARS_API)],
      );

      setHadiths(hadithResponse.data);
      setTopics(topicsResponse.data);
      setYears(yearsResponse.data);
    } catch (error) {
      console.error("Failed to load data:", error);
      setAlertModal({
        isOpen: true,
        title: "Failed to Load",
        message: "Failed to load Hadith data.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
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
        closeModal();
      }
    };

    window.addEventListener("keydown", handleEsc);

    return () => {
      window.removeEventListener("keydown", handleEsc);
    };
  }, [showModal, saving]);

  useEffect(() => {
    if (!hadiths.length) return;

    const editId = searchParams.get("edit");

    if (!editId) return;

    const hadith = hadiths.find((item) => item.id === Number(editId));

    if (hadith) {
      openEditModal(hadith);

      searchParams.delete("edit");
      setSearchParams(searchParams);
    }
  }, [hadiths]);

  // Search
  const filteredHadiths = hadiths.filter((hadith) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      hadith.collection.toLowerCase().includes(search) ||
      hadith.hadithNumber.toLowerCase().includes(search) ||
      hadith.content.toLowerCase().includes(search) ||
      (hadith.topic?.name || "").toLowerCase().includes(search) ||
      hadith.usages?.some(
        (usage) =>
          String(usage.calendarYear?.year || "").includes(search) ||
          (usage.calendarMonth?.name || "").toLowerCase().includes(search),
      );

    const matchesView = viewMode === "all" ? true : hadith.usages?.length === 0;

    return matchesSearch && matchesView;
  });

  // Open Add Modal
  const openAddModal = () => {
    setEditingHadith(null);
    setForm(getEmptyForm());
    setShowModal(true);
  };

  // Open Edit Modal
  const openEditModal = (hadith) => {
    setEditingHadith(hadith);

    setForm({
      collection: hadith.collection,
      hadithNumber: hadith.hadithNumber,
      content: hadith.content,
      topicId: hadith.topicId || "",

      calendarUsages: hadith.usages.map((usage) => ({
        calendarYearId: usage.calendarYearId,
        calendarMonthId: usage.calendarMonthId,
      })),
    });

    setShowModal(true);
  };

  // Close Modal
  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingHadith(null);
    setForm(getEmptyForm());
  };

  // Input Change
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }));
  };

  // Check whether Month is selected
  const isMonthSelected = (yearId, monthId) => {
    return form.calendarUsages.some(
      (usage) =>
        Number(usage.calendarYearId) === Number(yearId) &&
        Number(usage.calendarMonthId) === Number(monthId),
    );
  };

  // Select / Unselect Month
  const handleMonthChange = (yearId, monthId) => {
    setForm((currentForm) => {
      const alreadySelected = currentForm.calendarUsages.some(
        (usage) =>
          Number(usage.calendarYearId) === Number(yearId) &&
          Number(usage.calendarMonthId) === Number(monthId),
      );

      if (alreadySelected) {
        return {
          ...currentForm,

          calendarUsages: currentForm.calendarUsages.filter(
            (usage) =>
              !(
                Number(usage.calendarYearId) === Number(yearId) &&
                Number(usage.calendarMonthId) === Number(monthId)
              ),
          ),
        };
      }

      return {
        ...currentForm,

        calendarUsages: [
          ...currentForm.calendarUsages,
          {
            calendarYearId: Number(yearId),
            calendarMonthId: Number(monthId),
          },
        ],
      };
    });
  };

  // Select / Clear all months
  const handleSelectAllMonths = (year) => {
    const months = year.months || [];

    if (months.length === 0) return;

    setForm((currentForm) => {
      const allSelected = months.every((month) =>
        currentForm.calendarUsages.some(
          (usage) =>
            Number(usage.calendarYearId) === Number(year.id) &&
            Number(usage.calendarMonthId) === Number(month.id),
        ),
      );

      // Clear all months of this year
      if (allSelected) {
        return {
          ...currentForm,

          calendarUsages: currentForm.calendarUsages.filter(
            (usage) => Number(usage.calendarYearId) !== Number(year.id),
          ),
        };
      }

      // Remove existing selections of this year
      const usagesWithoutThisYear = currentForm.calendarUsages.filter(
        (usage) => Number(usage.calendarYearId) !== Number(year.id),
      );

      // Add all 12 months
      const allMonthUsages = months.map((month) => ({
        calendarYearId: Number(year.id),
        calendarMonthId: Number(month.id),
      }));

      return {
        ...currentForm,

        calendarUsages: [...usagesWithoutThisYear, ...allMonthUsages],
      };
    });
  };

  // Add / Update Hadith
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !form.collection.trim() ||
      !form.hadithNumber.trim() ||
      !form.content.trim()
    ) {
      setAlertModal({
        isOpen: true,
        title: "Required Fields",
        message: "Please fill all required fields.",
        type: "warning",
      });
      return;
    }

    try {
      setSaving(true);

      const data = {
        collection: form.collection.trim(),
        hadithNumber: form.hadithNumber.trim(),
        content: form.content.trim(),

        topicId: form.topicId ? Number(form.topicId) : null,

        calendarUsages: form.calendarUsages.map((usage) => ({
          calendarYearId: Number(usage.calendarYearId),

          calendarMonthId: usage.calendarMonthId
            ? Number(usage.calendarMonthId)
            : null,
        })),
      };

      if (editingHadith) {
        await api.put(`${HADITH_API}/${editingHadith.id}`, data);
      } else {
        await api.post(HADITH_API, data);
      }

      setShowModal(false);
      setEditingHadith(null);
      setForm(getEmptyForm());

      setAlertModal({
        isOpen: true,
        title: editingHadith ? "Hadith Updated" : "Hadith Added",
        message: editingHadith
          ? "Hadith updated successfully."
          : "Hadith added successfully.",
        type: "success",
      });

      const from = searchParams.get("from");

      if (from) {
        navigate(from);
        return;
      }

      await fetchData();
    } catch (error) {
      console.error("Failed to save Hadith:", error);

      setAlertModal({
        isOpen: true,
        title: "Save Failed",
        message: error.response?.data?.message || "Failed to save Hadith.",
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  // Delete Hadith
  const handleDelete = async () => {
    if (!deleteId) return;

    try {
      await api.delete(`${HADITH_API}/${deleteId}`);

      setHadiths((currentHadiths) =>
        currentHadiths.filter((hadith) => hadith.id !== deleteId),
      );

      setDeleteId(null);

      setAlertModal({
        isOpen: true,
        title: "Hadith Deleted",
        message: "Hadith deleted successfully.",
        type: "success",
      });
    } catch (error) {
      console.error("Failed to delete Hadith:", error);

      setDeleteId(null);

      setAlertModal({
        isOpen: true,
        title: "Delete Failed",
        message: error.response?.data?.message || "Failed to delete Hadith.",
        type: "error",
      });
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Hadith ({hadiths.length})</h1>

          <p className="mt-2 text-gray-500">
            Manage Hadith and track their monthly calendar usage.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 rounded-lg bg-green-700 px-5 py-3 text-sm font-medium text-white hover:bg-green-800 hover:scale-[1.02] cursor-pointer active:scale-[0.98]
transition-all
duration-200
disabled:opacity-50
disabled:cursor-not-allowed"
        >
          <Plus size={18} />
          Add Hadith
        </button>
      </div>

      {/* Search */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="relative max-w-xl">
          <Search
            size={19}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            placeholder="Search by collection, reference, topic, year or month..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-lg border border-gray-300 py-3 pl-11 pr-4 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
          />
        </div>
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={() => setViewMode("all")}
            className={`rounded-lg border px-4 py-2 text-sm font-medium transition ${
              viewMode === "all"
                ? "border-green-700 bg-green-700 text-white"
                : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
            }`}
          >
            All
          </button>

          <button
            type="button"
            onClick={() => setViewMode("unused")}
            className={`rounded-lg border px-4 py-2 text-sm font-medium transition ${
              viewMode === "unused"
                ? "bg-yellow-500 text-white"
                : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
            }`}
          >
            Unused
          </button>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={32} className="animate-spin text-green-700" />

          <span className="ml-3 text-gray-500">Loading Hadith...</span>
        </div>
      )}

      {/* Table */}
      {!loading && (
        <>
          <div className="md:hidden max-h-[650px] overflow-y-auto space-y-4 pr-1 scroll-area">
            {filteredHadiths.length === 0 ? (
              <div className="flex min-h-[220px] items-center justify-center rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
                <div>
                  <Library size={40} className="mx-auto text-gray-300" />

                  <h3 className="mt-4 font-semibold text-gray-700">
                    No Hadith found
                  </h3>

                  <p className="mt-2 text-sm text-gray-500">
                    Add your first Hadith.
                  </p>
                </div>
              </div>
            ) : (
              filteredHadiths.map((hadith) => (
                <div
                  key={hadith.id}
                  className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
                >
                  {/* Reference */}
                  <div className="border-b border-gray-100 pb-3">
                    <p className="text-xs font-semibold uppercase text-gray-500">
                      Reference
                    </p>

                    <div className="mt-2 flex items-center gap-2">
                      <Library size={18} className="text-green-700" />

                      <div>
                        <p className="font-semibold">{hadith.collection}</p>

                        <p className="text-sm text-gray-500">
                          Hadith {hadith.hadithNumber}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="border-b border-gray-100 py-3">
                    <p className="mb-2 text-xs font-semibold uppercase text-gray-500">
                      Content
                    </p>

                    <p className="text-sm leading-6">{hadith.content}</p>
                  </div>

                  {/* Topic */}
                  <div className="border-b border-gray-100 py-3">
                    <p className="mb-2 text-xs font-semibold uppercase text-gray-500">
                      Topic
                    </p>

                    <span className="inline-flex rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                      {hadith.topic?.name || "Uncategorized"}
                    </span>
                  </div>

                  {/* Used In */}
                  <div className="border-b border-gray-100 py-3">
                    <p className="mb-2 text-xs font-semibold uppercase text-gray-500">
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
                        <StatusBadge show />
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex justify-end gap-2 pt-4">
                    <button
                      onClick={() => openEditModal(hadith)}
                      className="rounded-lg border border-gray-200 p-2 hover:bg-green-50 hover:text-green-700"
                    >
                      <Pencil size={18} />
                    </button>

                    <button
                      onClick={() => setDeleteId(hadith.id)}
                      className="rounded-lg border border-gray-200 p-2 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="hidden md:block rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
            <div className="max-h-[400px] overflow-auto scroll-area">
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
                      Topic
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
                  {filteredHadiths.map((hadith) => (
                    <tr key={hadith.id} className="hover:bg-gray-50">
                      {/* Reference */}
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="rounded-lg bg-green-50 p-2 text-green-700">
                            <Library size={18} />
                          </div>

                          <div>
                            <p className="font-semibold text-gray-900">
                              {hadith.collection}
                            </p>

                            <p className="mt-1 text-xs text-gray-500">
                              Hadith {hadith.hadithNumber}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Content */}
                      <td className="max-w-md px-6 py-5">
                        <p className="text-sm leading-6 text-gray-600">
                          {hadith.content}
                        </p>
                      </td>

                      {/* Topic */}
                      <td className="px-6 py-5">
                        <span className="inline-flex rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                          {hadith.topic?.name || "Uncategorized"}
                        </span>
                      </td>

                      {/* Year + Month */}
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
                            <StatusBadge show />
                          )}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-5">
                        <div className="flex gap-1">
                          <button
                            onClick={() => openEditModal(hadith)}
                            className="rounded-lg p-2 text-gray-400 hover:bg-green-50 hover:text-green-700 active:scale-[0.98]
transition-all
duration-200
disabled:opacity-50
disabled:cursor-not-allowed cursor-pointer"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            onClick={() => setDeleteId(hadith.id)}
                            className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600 active:scale-[0.98]
transition-all
duration-200
disabled:opacity-50
disabled:cursor-not-allowed cursor-pointer"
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

            {/* Empty */}
            {filteredHadiths.length === 0 && (
              <div className="flex min-h-[220px] items-center justify-center rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
                <div>
                  <Library size={40} className="mx-auto text-gray-300" />

                  <h3 className="mt-4 font-semibold text-gray-700">
                    No Hadith found
                  </h3>

                  <p className="mt-2 text-sm text-gray-500">
                    Add your first Hadith.
                  </p>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* Add / Edit Modal */}

      <AnimatePresence>
        {showModal && (
          <motion.div
            onClick={closeModal}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-50 overflow-y-auto bg-black/40 backdrop-blur-[2px] p-4"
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
              className="mx-auto my-8 w-full max-w-3xl rounded-xl bg-white p-6 shadow-xl"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    {editingHadith ? "Edit Hadith" : "Add Hadith"}
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Enter Hadith information and select the months in which it
                    was used.
                  </p>
                </div>

                <button
                  onClick={closeModal}
                  className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 active:scale-[0.98]
transition-all
duration-200
disabled:opacity-50
disabled:cursor-not-allowed cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                {/* Collection + Number */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Hadith Collection *
                    </label>

                    <input
                      name="collection"
                      value={form.collection}
                      onChange={handleChange}
                      placeholder="Example: Sahih al-Bukhari"
                      className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-600"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Hadith Number *
                    </label>

                    <input
                      name="hadithNumber"
                      value={form.hadithNumber}
                      onChange={handleChange}
                      placeholder="Example: 5671"
                      className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-600"
                    />
                  </div>
                </div>

                {/* Content */}
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Gujarati Content *
                  </label>

                  <textarea
                    rows="5"
                    name="content"
                    value={form.content}
                    onChange={handleChange}
                    placeholder="અહીં ગુજરાતી હદીસ લખો..."
                    className="mt-2 w-full resize-none rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-600"
                  />
                </div>

                {/* Topic */}
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Topic
                  </label>

                  <div className="relative mt-2">
                    <button
                      type="button"
                      onClick={() => setShowTopicPicker((prev) => !prev)}
                      disabled={saving}
                      className="flex w-full items-center justify-between rounded-lg border border-gray-300 bg-white px-4 py-3 text-left outline-none transition hover:border-green-500 focus:border-green-600 disabled:bg-gray-100"
                    >
                      <span
                        className={
                          form.topicId ? "text-gray-900" : "text-gray-400"
                        }
                      >
                        {form.topicId
                          ? topics.find(
                              (topic) =>
                                String(topic.id) === String(form.topicId),
                            )?.name || "Select Topic"
                          : "Select Topic"}
                      </span>

                      <ChevronDown
                        size={18}
                        className={`text-gray-400 transition-transform ${
                          showTopicPicker ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {showTopicPicker && (
                      <div className="absolute left-0 right-0 z-30 mt-2 max-h-60 overflow-y-auto rounded-lg border border-gray-200 bg-white p-1 shadow-lg">
                        <button
                          type="button"
                          onClick={() => {
                            setForm((currentForm) => ({
                              ...currentForm,
                              topicId: "",
                            }));
                            setShowTopicPicker(false);
                          }}
                          className={`flex w-full items-center justify-between rounded-md px-3 py-2.5 text-left text-sm transition hover:bg-green-50 ${
                            !form.topicId
                              ? "bg-green-50 text-green-700"
                              : "text-gray-700"
                          }`}
                        >
                          <span>Select Topic</span>

                          {!form.topicId && <Check size={16} />}
                        </button>

                        {topics.map((topic) => {
                          const selected =
                            String(form.topicId) === String(topic.id);

                          return (
                            <button
                              key={topic.id}
                              type="button"
                              onClick={() => {
                                setForm((currentForm) => ({
                                  ...currentForm,
                                  topicId: String(topic.id),
                                }));
                                setShowTopicPicker(false);
                              }}
                              className={`flex w-full items-center justify-between rounded-md px-3 py-2.5 text-left text-sm transition hover:bg-green-50 ${
                                selected
                                  ? "bg-green-50 font-medium text-green-700"
                                  : "text-gray-700"
                              }`}
                            >
                              <span>{topic.name}</span>

                              {selected && <Check size={16} />}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                {/* Year + Month Selection */}
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Calendar Usage
                  </label>

                  <p className="mt-1 text-xs text-gray-500">
                    Select the year and month in which this Hadith appeared in
                    the calendar.
                  </p>

                  {years.length > 0 ? (
                    <div className="mt-4 max-h-96 space-y-4 overflow-y-auto rounded-xl border border-gray-200 p-4">
                      {years.map((year) => {
                        const months = year.months || [];

                        const selectedCount = months.filter((month) =>
                          isMonthSelected(year.id, month.id),
                        ).length;

                        const allSelected =
                          months.length > 0 && selectedCount === months.length;

                        return (
                          <div
                            key={year.id}
                            className="rounded-xl border border-gray-200 p-4"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <div>
                                <div className="flex items-center gap-2">
                                  <CalendarDays
                                    size={18}
                                    className="text-green-700"
                                  />

                                  <h3 className="font-semibold text-gray-900">
                                    {year.year}
                                  </h3>
                                </div>

                                <p className="mt-1 text-xs text-gray-500">
                                  {selectedCount} of {months.length} months
                                  selected
                                </p>
                              </div>

                              {months.length > 0 && (
                                <button
                                  type="button"
                                  onClick={() => handleSelectAllMonths(year)}
                                  className="text-xs font-medium text-green-700 hover:text-green-800 active:scale-[0.98]
transition-all
duration-200
disabled:opacity-50
disabled:cursor-not-allowed cursor-pointer"
                                >
                                  {allSelected ? "Clear All" : "Select All"}
                                </button>
                              )}
                            </div>

                            {months.length > 0 ? (
                              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                                {months.map((month) => (
                                  <label
                                    key={month.id}
                                    className={`flex cursor-pointer items-center gap-2 rounded-lg border p-2.5 text-xs transition ${
                                      isMonthSelected(year.id, month.id)
                                        ? "border-green-300 bg-green-50 text-green-800"
                                        : "border-gray-200 text-gray-700 hover:bg-gray-50"
                                    }`}
                                  >
                                    <input
                                      type="checkbox"
                                      checked={isMonthSelected(
                                        year.id,
                                        month.id,
                                      )}
                                      onChange={() =>
                                        handleMonthChange(year.id, month.id)
                                      }
                                      className="h-4 w-4 accent-green-700"
                                    />

                                    {month.name}
                                  </label>
                                ))}
                              </div>
                            ) : (
                              <p className="mt-3 text-sm text-orange-600">
                                No months found for this calendar year.
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="mt-3 rounded-lg bg-orange-50 p-3 text-sm text-orange-700">
                      No calendar years available. Add a calendar year first.
                    </p>
                  )}
                </div>

                {/* Buttons */}
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={closeModal}
                    className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 active:scale-[0.98]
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
                    className="flex items-center gap-2 rounded-lg bg-green-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-green-800 disabled:opacity-60 active:scale-[0.98]
transition-all
duration-200
disabled:opacity-50
disabled:cursor-not-allowed cursor-pointer"
                  >
                    {saving && <Loader2 size={16} className="animate-spin" />}

                    {saving
                      ? "Saving..."
                      : editingHadith
                        ? "Save Changes"
                        : "Add Hadith"}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation */}
      <AlertModal
        isOpen={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Hadith?"
        message="Are you sure you want to delete this Hadith? This action cannot be undone."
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

export default Hadith;
