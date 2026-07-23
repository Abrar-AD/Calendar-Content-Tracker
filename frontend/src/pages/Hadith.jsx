import { useEffect, useState } from "react";
import axios from "axios";
import {
  Plus,
  Search,
  Library,
  Pencil,
  Trash2,
  X,
  CalendarDays,
  Loader2,
} from "lucide-react";

const HADITH_API = "http://localhost:5000/api/hadith";
const TOPICS_API = "http://localhost:5000/api/topics";
const YEARS_API = "http://localhost:5000/api/calendar-years";

const emptyForm = {
  collection: "",
  hadithNumber: "",
  content: "",
  topicId: "",
  calendarYearIds: [],
};

function Hadith() {
  const [hadiths, setHadiths] = useState([]);
  const [topics, setTopics] = useState([]);
  const [years, setYears] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingHadith, setEditingHadith] = useState(null);

  const [form, setForm] = useState(emptyForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Fetch Hadith, Topics and Calendar Years
  const fetchData = async () => {
    try {
      setLoading(true);

      const [hadithResponse, topicsResponse, yearsResponse] =
        await Promise.all([
          axios.get(HADITH_API),
          axios.get(TOPICS_API),
          axios.get(YEARS_API),
        ]);

      setHadiths(hadithResponse.data);
      setTopics(topicsResponse.data);
      setYears(yearsResponse.data);
    } catch (error) {
      console.error("Failed to load data:", error);
      alert("Failed to load Hadith data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Search
  const filteredHadiths = hadiths.filter((hadith) => {
    const search = searchTerm.toLowerCase();

    return (
      hadith.collection.toLowerCase().includes(search) ||
      hadith.hadithNumber.toLowerCase().includes(search) ||
      hadith.content.toLowerCase().includes(search) ||
      (hadith.topic?.name || "")
        .toLowerCase()
        .includes(search)
    );
  });

  // Add Modal
  const openAddModal = () => {
    setEditingHadith(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  // Edit Modal
  const openEditModal = (hadith) => {
    setEditingHadith(hadith);

    setForm({
      collection: hadith.collection,
      hadithNumber: hadith.hadithNumber,
      content: hadith.content,
      topicId: hadith.topicId || "",
      calendarYearIds: hadith.usages.map(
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

  // Add / Update Hadith
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !form.collection.trim() ||
      !form.hadithNumber.trim() ||
      !form.content.trim()
    ) {
      alert("Please fill all required fields.");
      return;
    }

    try {
      setSaving(true);

      const data = {
        collection: form.collection,
        hadithNumber: form.hadithNumber,
        content: form.content,

        topicId: form.topicId
          ? Number(form.topicId)
          : null,

        calendarYearIds:
          form.calendarYearIds.map(Number),
      };

      if (editingHadith) {
        await axios.put(
          `${HADITH_API}/${editingHadith.id}`,
          data
        );
      } else {
        await axios.post(HADITH_API, data);
      }

      setShowModal(false);
      setEditingHadith(null);
      setForm(emptyForm);

      await fetchData();
    } catch (error) {
      console.error("Failed to save Hadith:", error);

      alert(
        error.response?.data?.message ||
          "Failed to save Hadith."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete Hadith
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this Hadith?"
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(`${HADITH_API}/${id}`);

      setHadiths((currentHadiths) =>
        currentHadiths.filter(
          (hadith) => hadith.id !== id
        )
      );
    } catch (error) {
      console.error("Failed to delete Hadith:", error);

      alert("Failed to delete Hadith.");
    }
  };

  return (
    <div className="space-y-8">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Hadith
          </h1>

          <p className="mt-2 text-gray-500">
            Manage Hadith and track their calendar usage.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 rounded-lg bg-green-700 px-5 py-3 text-sm font-medium text-white hover:bg-green-800"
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
            placeholder="Search by collection, reference, topic or content..."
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
            Loading Hadith...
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

                {filteredHadiths.map((hadith) => (

                  <tr
                    key={hadith.id}
                    className="hover:bg-gray-50"
                  >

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

                      <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                        {hadith.topic?.name ||
                          "Uncategorized"}
                      </span>

                    </td>

                    {/* Calendar Years */}
                    <td className="px-6 py-5">

                      <div className="flex flex-wrap gap-2">

                        {hadith.usages.length > 0 ? (

                          hadith.usages.map((usage) => (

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
                            openEditModal(hadith)
                          }
                          className="rounded-lg p-2 text-gray-400 hover:bg-green-50 hover:text-green-700"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          onClick={() =>
                            handleDelete(hadith.id)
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
          {filteredHadiths.length === 0 && (

            <div className="p-12 text-center">

              <Library
                size={40}
                className="mx-auto text-gray-300"
              />

              <h3 className="mt-4 font-semibold text-gray-700">
                No Hadith found
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Add your first Hadith.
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
                  {editingHadith
                    ? "Edit Hadith"
                    : "Add Hadith"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Enter Hadith information and usage history.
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

              {/* Calendar Years */}
              <div>

                <label className="text-sm font-medium text-gray-700">
                  Used in Calendar Years
                </label>

                <p className="mt-1 text-xs text-gray-500">
                  Select all years in which this Hadith was used.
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
                    No calendar years available.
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
                    : editingHadith
                      ? "Save Changes"
                      : "Add Hadith"}

                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}

export default Hadith;
