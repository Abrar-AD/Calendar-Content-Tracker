import { useEffect, useState } from "react";
import axios from "axios";
import {
  Plus,
  Search,
  BookOpen,
  Pencil,
  Trash2,
  X,
  CalendarDays,
  Loader2,
} from "lucide-react";

const VERSES_API = "http://localhost:5000/api/quran-verses";
const TOPICS_API = "http://localhost:5000/api/topics";
const YEARS_API = "http://localhost:5000/api/calendar-years";

const getEmptyForm = () => ({
  surahName: "",
  surahNumber: "",
  ayahNumber: "",
  content: "",
  topicId: "",
  calendarUsages: [],
});

function QuranVerses() {
  const [verses, setVerses] = useState([]);
  const [topics, setTopics] = useState([]);
  const [years, setYears] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingVerse, setEditingVerse] = useState(null);

  const [form, setForm] = useState(getEmptyForm());

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Fetch all required data
  const fetchData = async () => {
    try {
      setLoading(true);

      const [versesResponse, topicsResponse, yearsResponse] =
        await Promise.all([
          axios.get(VERSES_API),
          axios.get(TOPICS_API),
          axios.get(YEARS_API),
        ]);

      setVerses(versesResponse.data);
      setTopics(topicsResponse.data);
      setYears(yearsResponse.data);
    } catch (error) {
      console.error("Failed to load data:", error);
      alert("Failed to load Qur'an data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Search
  const filteredVerses = verses.filter((verse) => {
    const search = searchTerm.toLowerCase();

    return (
      verse.surahName.toLowerCase().includes(search) ||
      `${verse.surahNumber}:${verse.ayahNumber}`.includes(search) ||
      verse.content.toLowerCase().includes(search) ||
      (verse.topic?.name || "")
        .toLowerCase()
        .includes(search) ||
      verse.usages?.some(
        (usage) =>
          String(usage.calendarYear?.year || "").includes(search) ||
          (usage.calendarMonth?.name || "")
            .toLowerCase()
            .includes(search)
      )
    );
  });

  // Open Add Modal
  const openAddModal = () => {
    setEditingVerse(null);
    setForm(getEmptyForm());
    setShowModal(true);
  };

  // Open Edit Modal
  const openEditModal = (verse) => {
    setEditingVerse(verse);

    setForm({
      surahName: verse.surahName,
      surahNumber: verse.surahNumber,
      ayahNumber: verse.ayahNumber,
      content: verse.content,
      topicId: verse.topicId || "",

      calendarUsages: verse.usages.map((usage) => ({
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
    setEditingVerse(null);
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

  // Check if a specific Year + Month is selected
  const isMonthSelected = (yearId, monthId) => {
    return form.calendarUsages.some(
      (usage) =>
        Number(usage.calendarYearId) === Number(yearId) &&
        Number(usage.calendarMonthId) === Number(monthId)
    );
  };

  // Select / Unselect Month
  const handleMonthChange = (yearId, monthId) => {
    setForm((currentForm) => {
      const alreadySelected =
        currentForm.calendarUsages.some(
          (usage) =>
            Number(usage.calendarYearId) === Number(yearId) &&
            Number(usage.calendarMonthId) === Number(monthId)
        );

      if (alreadySelected) {
        return {
          ...currentForm,

          calendarUsages:
            currentForm.calendarUsages.filter(
              (usage) =>
                !(
                  Number(usage.calendarYearId) ===
                    Number(yearId) &&
                  Number(usage.calendarMonthId) ===
                    Number(monthId)
                )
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

  // Select / Unselect all months of a year
  const handleSelectAllMonths = (year) => {
    const months = year.months || [];

    if (months.length === 0) return;

    setForm((currentForm) => {
      const allSelected = months.every((month) =>
        currentForm.calendarUsages.some(
          (usage) =>
            Number(usage.calendarYearId) ===
              Number(year.id) &&
            Number(usage.calendarMonthId) ===
              Number(month.id)
        )
      );

      if (allSelected) {
        return {
          ...currentForm,

          calendarUsages:
            currentForm.calendarUsages.filter(
              (usage) =>
                Number(usage.calendarYearId) !==
                Number(year.id)
            ),
        };
      }

      const usagesWithoutThisYear =
        currentForm.calendarUsages.filter(
          (usage) =>
            Number(usage.calendarYearId) !==
            Number(year.id)
        );

      const allMonthUsages = months.map((month) => ({
        calendarYearId: Number(year.id),
        calendarMonthId: Number(month.id),
      }));

      return {
        ...currentForm,
        calendarUsages: [
          ...usagesWithoutThisYear,
          ...allMonthUsages,
        ],
      };
    });
  };

  // Add / Update Verse
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !form.surahName.trim() ||
      !form.surahNumber ||
      !form.ayahNumber ||
      !form.content.trim()
    ) {
      alert("Please fill all required fields.");
      return;
    }

    try {
      setSaving(true);

      const data = {
        surahName: form.surahName.trim(),
        surahNumber: Number(form.surahNumber),
        ayahNumber: Number(form.ayahNumber),
        content: form.content.trim(),

        topicId: form.topicId
          ? Number(form.topicId)
          : null,

        calendarUsages: form.calendarUsages.map(
          (usage) => ({
            calendarYearId: Number(
              usage.calendarYearId
            ),

            calendarMonthId: usage.calendarMonthId
              ? Number(usage.calendarMonthId)
              : null,
          })
        ),
      };

      if (editingVerse) {
        await axios.put(
          `${VERSES_API}/${editingVerse.id}`,
          data
        );
      } else {
        await axios.post(VERSES_API, data);
      }

      setShowModal(false);
      setEditingVerse(null);
      setForm(getEmptyForm());

      await fetchData();
    } catch (error) {
      console.error("Failed to save verse:", error);

      alert(
        error.response?.data?.message ||
          "Failed to save Qur'an verse."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete Verse
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this Qur'an verse?"
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(`${VERSES_API}/${id}`);

      setVerses((currentVerses) =>
        currentVerses.filter(
          (verse) => verse.id !== id
        )
      );
    } catch (error) {
      console.error("Failed to delete verse:", error);
      alert("Failed to delete Qur'an verse.");
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Qur'an Verses
          </h1>

          <p className="mt-2 text-gray-500">
            Manage Qur'an verses and track their monthly
            calendar usage.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 rounded-lg bg-green-700 px-5 py-3 text-sm font-medium text-white hover:bg-green-800"
        >
          <Plus size={18} />
          Add Verse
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
            placeholder="Search by Surah, reference, topic, year or month..."
            value={searchTerm}
            onChange={(e) =>
              setSearchTerm(e.target.value)
            }
            className="w-full rounded-lg border border-gray-300 py-3 pl-11 pr-4 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
          />
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-20">
          <Loader2
            size={32}
            className="animate-spin text-green-700"
          />

          <span className="ml-3 text-gray-500">
            Loading Qur'an verses...
          </span>
        </div>
      )}

      {/* Table */}
      {!loading && (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="border-b border-gray-200 bg-gray-50">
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
                {filteredVerses.map((verse) => (
                  <tr
                    key={verse.id}
                    className="hover:bg-gray-50"
                  >
                    {/* Reference */}
                    <td className="whitespace-nowrap px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-green-50 p-2 text-green-700">
                          <BookOpen size={18} />
                        </div>

                        <div>
                          <p className="font-semibold text-gray-900">
                            {verse.surahNumber}:
                            {verse.ayahNumber}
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

                    {/* Topic */}
                    <td className="px-6 py-5">
                      <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                        {verse.topic?.name ||
                          "Uncategorized"}
                      </span>
                    </td>

                    {/* Year + Month */}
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
                          <span className="text-sm text-gray-400">
                            Not used
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-5">
                      <div className="flex gap-1">
                        <button
                          onClick={() =>
                            openEditModal(verse)
                          }
                          className="rounded-lg p-2 text-gray-400 hover:bg-green-50 hover:text-green-700"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          onClick={() =>
                            handleDelete(verse.id)
                          }
                          className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600"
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

          {filteredVerses.length === 0 && (
            <div className="p-12 text-center">
              <BookOpen
                size={40}
                className="mx-auto text-gray-300"
              />

              <h3 className="mt-4 font-semibold text-gray-700">
                No Qur'an verses found
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Add your first Qur'an verse.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/40 p-4">
          <div className="mx-auto my-8 w-full max-w-3xl rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {editingVerse
                    ? "Edit Qur'an Verse"
                    : "Add Qur'an Verse"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Enter verse information and select the
                  months in which it was used.
                </p>
              </div>

              <button
                onClick={closeModal}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="mt-6 space-y-5"
            >
              {/* Surah Information */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Surah Name *
                  </label>

                  <input
                    name="surahName"
                    value={form.surahName}
                    onChange={handleChange}
                    placeholder="Al-Baqarah"
                    className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-600"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Surah Number *
                  </label>

                  <input
                    type="number"
                    name="surahNumber"
                    value={form.surahNumber}
                    onChange={handleChange}
                    placeholder="2"
                    className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-600"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Ayah Number *
                  </label>

                  <input
                    type="number"
                    name="ayahNumber"
                    value={form.ayahNumber}
                    onChange={handleChange}
                    placeholder="153"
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
                  placeholder="અહીં ગુજરાતી કન્ટેન્ટ લખો..."
                  className="mt-2 w-full resize-none rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-600"
                />
              </div>

              {/* Topic */}
              <div>
                <label className="text-sm font-medium text-gray-700">
                  Topic
                </label>

                <select
                  name="topicId"
                  value={form.topicId}
                  onChange={handleChange}
                  className="mt-2 w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-green-600"
                >
                  <option value="">
                    Select Topic
                  </option>

                  {topics.map((topic) => (
                    <option
                      key={topic.id}
                      value={topic.id}
                    >
                      {topic.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Year + Month Selection */}
              <div>
                <label className="text-sm font-medium text-gray-700">
                  Calendar Usage
                </label>

                <p className="mt-1 text-xs text-gray-500">
                  Select the year and month in which this
                  verse appeared in the calendar.
                </p>

                {years.length > 0 ? (
                  <div className="mt-4 max-h-96 space-y-4 overflow-y-auto rounded-xl border border-gray-200 p-4">
                    {years.map((year) => {
                      const months = year.months || [];

                      const selectedCount =
                        months.filter((month) =>
                          isMonthSelected(
                            year.id,
                            month.id
                          )
                        ).length;

                      const allSelected =
                        months.length > 0 &&
                        selectedCount ===
                          months.length;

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
                                {selectedCount} of{" "}
                                {months.length} months
                                selected
                              </p>
                            </div>

                            {months.length > 0 && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleSelectAllMonths(
                                    year
                                  )
                                }
                                className="text-xs font-medium text-green-700 hover:text-green-800"
                              >
                                {allSelected
                                  ? "Clear All"
                                  : "Select All"}
                              </button>
                            )}
                          </div>

                          {months.length > 0 ? (
                            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                              {months.map(
                                (month) => (
                                  <label
                                    key={
                                      month.id
                                    }
                                    className={`flex cursor-pointer items-center gap-2 rounded-lg border p-2.5 text-sm transition ${
                                      isMonthSelected(
                                        year.id,
                                        month.id
                                      )
                                        ? "border-green-300 bg-green-50 text-green-800"
                                        : "border-gray-200 text-gray-700 hover:bg-gray-50"
                                    }`}
                                  >
                                    <input
                                      type="checkbox"
                                      checked={isMonthSelected(
                                        year.id,
                                        month.id
                                      )}
                                      onChange={() =>
                                        handleMonthChange(
                                          year.id,
                                          month.id
                                        )
                                      }
                                      className="h-4 w-4 accent-green-700"
                                    />

                                    {month.name}
                                  </label>
                                )
                              )}
                            </div>
                          ) : (
                            <p className="mt-3 text-sm text-orange-600">
                              No months found for
                              this calendar year.
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="mt-3 rounded-lg bg-orange-50 p-3 text-sm text-orange-700">
                    No calendar years available. Add a
                    calendar year first.
                  </p>
                )}
              </div>

              {/* Buttons */}
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  disabled={saving}
                  onClick={closeModal}
                  className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 rounded-lg bg-green-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-green-800 disabled:opacity-60"
                >
                  {saving && (
                    <Loader2
                      size={16}
                      className="animate-spin"
                    />
                  )}

                  {saving
                    ? "Saving..."
                    : editingVerse
                      ? "Save Changes"
                      : "Add Verse"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default QuranVerses;
