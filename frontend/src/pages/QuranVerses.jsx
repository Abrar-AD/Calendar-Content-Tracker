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

const emptyForm = {
  surahName: "",
  surahNumber: "",
  ayahNumber: "",
  content: "",
  topicId: "",
  calendarYearIds: [],
};

function QuranVerses() {
  const [verses, setVerses] = useState([]);
  const [topics, setTopics] = useState([]);
  const [years, setYears] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingVerse, setEditingVerse] = useState(null);

  const [form, setForm] = useState(emptyForm);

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
        .includes(search)
    );
  });

  // Open Add Modal
  const openAddModal = () => {
    setEditingVerse(null);
    setForm(emptyForm);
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
      calendarYearIds: verse.usages.map(
        (usage) => usage.calendarYear.id
      ),
    });

    setShowModal(true);
  };

  // Input Change
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // Calendar Year Checkbox
  const handleYearChange = (yearId) => {
    setForm((currentForm) => {
      const alreadySelected =
        currentForm.calendarYearIds.includes(yearId);

      return {
        ...currentForm,

        calendarYearIds: alreadySelected
          ? currentForm.calendarYearIds.filter(
              (id) => id !== yearId
            )
          : [...currentForm.calendarYearIds, yearId],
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
        surahName: form.surahName,
        surahNumber: Number(form.surahNumber),
        ayahNumber: Number(form.ayahNumber),
        content: form.content,

        topicId: form.topicId
          ? Number(form.topicId)
          : null,

        calendarYearIds:
          form.calendarYearIds.map(Number),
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
      setForm(emptyForm);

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
            Manage Qur'an verses and track their calendar usage.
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
            placeholder="Search by Surah, reference, topic or content..."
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

                    {/* Years */}
                    <td className="px-6 py-5">
                      <div className="flex flex-wrap gap-2">
                        {verse.usages.length > 0 ? (
                          verse.usages.map((usage) => (
                            <span
                              key={usage.id}
                              className="flex items-center gap-1 rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-600"
                            >
                              <CalendarDays size={12} />

                              {
                                usage.calendarYear
                                  .year
                              }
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

          {/* Empty */}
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
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
          <div className="my-8 w-full max-w-2xl rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {editingVerse
                    ? "Edit Qur'an Verse"
                    : "Add Qur'an Verse"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Enter verse information and usage history.
                </p>
              </div>

              <button
                onClick={() =>
                  setShowModal(false)
                }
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

              {/* Topic Dropdown */}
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

                {topics.length === 0 && (
                  <p className="mt-2 text-xs text-orange-600">
                    No topics available. Create a topic from
                    the Topics page first.
                  </p>
                )}
              </div>

              {/* Calendar Years */}
              <div>
                <label className="text-sm font-medium text-gray-700">
                  Used in Calendar Years
                </label>

                <p className="mt-1 text-xs text-gray-500">
                  Select all years in which this verse was used.
                </p>

                {years.length > 0 ? (
                  <div className="mt-3 grid max-h-48 grid-cols-2 gap-3 overflow-y-auto rounded-lg border border-gray-200 p-4 sm:grid-cols-3">
                    {years.map((year) => (
                      <label
                        key={year.id}
                        className="flex cursor-pointer items-center gap-2 rounded-lg p-2 hover:bg-gray-50"
                      >
                        <input
                          type="checkbox"
                          checked={form.calendarYearIds.includes(
                            year.id
                          )}
                          onChange={() =>
                            handleYearChange(
                              year.id
                            )
                          }
                          className="h-4 w-4 accent-green-700"
                        />

                        <span className="text-sm text-gray-700">
                          {year.year}
                        </span>
                      </label>
                    ))}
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
                  onClick={() =>
                    setShowModal(false)
                  }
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

