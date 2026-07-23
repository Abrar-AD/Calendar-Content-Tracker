import { useEffect, useState } from "react";
import axios from "axios";
import {
  Plus,
  Tags,
  Pencil,
  Trash2,
  X,
  Search,
  Loader2,
} from "lucide-react";

const API_URL = "http://localhost:5000/api/topics";

function Topics() {
  const [topics, setTopics] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingTopic, setEditingTopic] = useState(null);
  const [topicName, setTopicName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchTopics = async () => {
    try {
      setLoading(true);

      const response = await axios.get(API_URL);

      setTopics(response.data);
    } catch (error) {
      console.error(error);
      alert("Failed to load topics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTopics();
  }, []);

  const filteredTopics = topics.filter((topic) =>
    topic.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  const openAddModal = () => {
    setEditingTopic(null);
    setTopicName("");
    setDescription("");
    setShowModal(true);
  };

  const openEditModal = (topic) => {
    setEditingTopic(topic);
    setTopicName(topic.name);
    setDescription(topic.description || "");
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!topicName.trim()) {
      alert("Topic name is required.");
      return;
    }

    try {
      setSaving(true);

      const data = {
        name: topicName,
        description,
      };

      if (editingTopic) {
        await axios.put(
          `${API_URL}/${editingTopic.id}`,
          data
        );
      } else {
        await axios.post(API_URL, data);
      }

      setShowModal(false);
      setEditingTopic(null);
      setTopicName("");
      setDescription("");

      await fetchTopics();
    } catch (error) {
      console.error(error);

      alert(
        error.response?.data?.message ||
          "Failed to save topic."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this topic?"
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(`${API_URL}/${id}`);

      setTopics((currentTopics) =>
        currentTopics.filter(
          (topic) => topic.id !== id
        )
      );
    } catch (error) {
      console.error(error);

      alert("Failed to delete topic.");
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Topics
          </h1>

          <p className="mt-2 text-gray-500">
            Manage topics used to categorize Qur'an verses
            and Hadith.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 rounded-lg bg-green-700 px-5 py-3 text-sm font-medium text-white hover:bg-green-800"
        >
          <Plus size={18} />
          Add Topic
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
            placeholder="Search topics..."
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
        <div className="flex justify-center py-20">
          <Loader2
            size={32}
            className="animate-spin text-green-700"
          />
        </div>
      )}

      {/* Topics */}
      {!loading && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredTopics.map((topic) => {
            const totalItems =
              (topic._count?.quranVerses || 0) +
              (topic._count?.hadiths || 0);

            return (
              <div
                key={topic.id}
                className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-green-50 text-green-700">
                      <Tags size={21} />
                    </div>

                    <div>
                      <h2 className="font-semibold text-gray-900">
                        {topic.name}
                      </h2>

                      <p className="mt-1 text-xs text-gray-500">
                        {totalItems} items
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-1">
                    <button
                      onClick={() =>
                        openEditModal(topic)
                      }
                      className="rounded-lg p-2 text-gray-400 hover:bg-green-50 hover:text-green-700"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      onClick={() =>
                        handleDelete(topic.id)
                      }
                      className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>

                <p className="mt-5 text-sm leading-6 text-gray-500">
                  {topic.description ||
                    "No description available."}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* Empty */}
      {!loading && filteredTopics.length === 0 && (
        <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
          <Tags
            size={40}
            className="mx-auto text-gray-300"
          />

          <h3 className="mt-4 font-semibold text-gray-700">
            No topics found
          </h3>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">
                {editingTopic
                  ? "Edit Topic"
                  : "Add Topic"}
              </h2>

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
              <div>
                <label className="text-sm font-medium text-gray-700">
                  Topic Name
                </label>

                <input
                  value={topicName}
                  onChange={(e) =>
                    setTopicName(e.target.value)
                  }
                  placeholder="Example: Patience"
                  className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-600"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">
                  Description
                </label>

                <textarea
                  rows="4"
                  value={description}
                  onChange={(e) =>
                    setDescription(e.target.value)
                  }
                  className="mt-2 w-full resize-none rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-600"
                />
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    setShowModal(false)
                  }
                  className="rounded-lg border border-gray-300 px-4 py-2.5"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 rounded-lg bg-green-700 px-5 py-2.5 text-white disabled:opacity-60"
                >
                  {saving && (
                    <Loader2
                      size={16}
                      className="animate-spin"
                    />
                  )}

                  {saving
                    ? "Saving..."
                    : editingTopic
                      ? "Save Changes"
                      : "Add Topic"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Topics;
