import { useState } from "react";
import axios from "axios";
import {
  Search,
  BookOpen,
  Library,
  CalendarDays,
  Tag,
  Loader2,
} from "lucide-react";

const SEARCH_API = "http://localhost:5000/api/search";

function GlobalSearch() {
  const [searchTerm, setSearchTerm] = useState("");
  const [results, setResults] = useState({
    quranVerses: [],
    hadiths: [],
  });

  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();

    if (!searchTerm.trim()) {
      return;
    }

    try {
      setLoading(true);
      setHasSearched(true);

      const response = await axios.get(SEARCH_API, {
        params: {
          q: searchTerm.trim(),
        },
      });

      setResults({
        quranVerses: response.data.quranVerses || [],
        hadiths: response.data.hadiths || [],
      });
    } catch (error) {
      console.error("Search failed:", error);

      alert(
        error.response?.data?.message ||
          "Search failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const totalResults =
    results.quranVerses.length +
    results.hadiths.length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Global Search
        </h1>

        <p className="mt-2 text-gray-500">
          Search Qur'an verses and Hadith from your calendar
          database.
        </p>
      </div>

      {/* Search Box */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <form
          onSubmit={handleSearch}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <div className="relative flex-1">
            <Search
              size={20}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={searchTerm}
              onChange={(e) =>
                setSearchTerm(e.target.value)
              }
              placeholder="Search 2:153, Bukhari, Gujarati content, topic..."
              className="w-full rounded-lg border border-gray-300 py-3.5 pl-12 pr-4 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-lg bg-green-700 px-7 py-3.5 font-medium text-white hover:bg-green-800 disabled:opacity-60"
          >
            {loading ? (
              <Loader2
                size={19}
                className="animate-spin"
              />
            ) : (
              <Search size={19} />
            )}

            {loading ? "Searching..." : "Search"}
          </button>
        </form>

        <div className="mt-4 flex flex-wrap gap-2">
          <span className="text-xs text-gray-400">
            Try:
          </span>

          <span className="rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-600">
            2:153
          </span>

          <span className="rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-600">
            Bukhari
          </span>

          <span className="rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-600">
            Patience
          </span>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-16">
          <Loader2
            size={32}
            className="animate-spin text-green-700"
          />

          <span className="ml-3 text-gray-500">
            Searching database...
          </span>
        </div>
      )}

      {/* Initial State */}
      {!loading && !hasSearched && (
        <div className="rounded-xl border border-gray-200 bg-white p-16 text-center shadow-sm">
          <Search
            size={48}
            className="mx-auto text-gray-300"
          />

          <h2 className="mt-5 text-lg font-semibold text-gray-700">
            Search your calendar database
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
            Find Qur'an verses and Hadith by reference,
            collection, content or topic.
          </p>
        </div>
      )}

      {/* No Results */}
      {!loading &&
        hasSearched &&
        totalResults === 0 && (
          <div className="rounded-xl border border-gray-200 bg-white p-16 text-center shadow-sm">
            <Search
              size={45}
              className="mx-auto text-gray-300"
            />

            <h2 className="mt-4 text-lg font-semibold text-gray-700">
              No results found
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Try searching with another reference, word or
              topic.
            </p>
          </div>
        )}

      {/* Results */}
      {!loading &&
        hasSearched &&
        totalResults > 0 && (
          <div className="space-y-8">
            {/* Results Summary */}
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">
                Found{" "}
                <span className="font-semibold text-gray-900">
                  {totalResults}
                </span>{" "}
                result{totalResults !== 1 ? "s" : ""}
              </p>
            </div>

            {/* Qur'an Results */}
            {results.quranVerses.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <BookOpen
                    size={20}
                    className="text-green-700"
                  />

                  <h2 className="text-xl font-bold text-gray-900">
                    Qur'an Verses
                  </h2>

                  <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700">
                    {results.quranVerses.length}
                  </span>
                </div>

                <div className="space-y-4">
                  {results.quranVerses.map(
                    (verse) => (
                      <div
                        key={verse.id}
                        className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
                      >
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                          <div className="flex items-start gap-4">
                            <div className="rounded-lg bg-green-50 p-3 text-green-700">
                              <BookOpen size={22} />
                            </div>

                            <div>
                              <h3 className="text-lg font-bold text-gray-900">
                                {verse.surahName}
                              </h3>

                              <p className="mt-1 text-sm font-medium text-green-700">
                                Qur'an{" "}
                                {verse.surahNumber}:
                                {verse.ayahNumber}
                              </p>
                            </div>
                          </div>

                          {verse.topic && (
                            <div className="flex items-center gap-1 rounded-full bg-green-50 px-3 py-1.5 text-xs font-medium text-green-700">
                              <Tag size={13} />
                              {verse.topic.name}
                            </div>
                          )}
                        </div>

                        <div className="mt-5 rounded-lg bg-gray-50 p-4">
                          <p className="whitespace-pre-wrap text-sm leading-7 text-gray-700">
                            {verse.content}
                          </p>
                        </div>

                        <div className="mt-5">
                          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
                            <CalendarDays size={14} />
                            Used In
                          </p>

                          <div className="mt-3 flex flex-wrap gap-2">
                            {verse.usages.length >
                            0 ? (
                              verse.usages.map(
                                (usage) => (
                                  <span
                                    key={
                                      usage.id
                                    }
                                    className="rounded-md bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-600"
                                  >
                                    {
                                      usage
                                        .calendarYear
                                        .year
                                    }
                                  </span>
                                )
                              )
                            ) : (
                              <span className="text-sm text-gray-400">
                                No calendar usage
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  )}
                </div>
              </div>
            )}

            {/* Hadith Results */}
            {results.hadiths.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Library
                    size={20}
                    className="text-green-700"
                  />

                  <h2 className="text-xl font-bold text-gray-900">
                    Hadith
                  </h2>

                  <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700">
                    {results.hadiths.length}
                  </span>
                </div>

                <div className="space-y-4">
                  {results.hadiths.map(
                    (hadith) => (
                      <div
                        key={hadith.id}
                        className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
                      >
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                          <div className="flex items-start gap-4">
                            <div className="rounded-lg bg-green-50 p-3 text-green-700">
                              <Library size={22} />
                            </div>

                            <div>
                              <h3 className="text-lg font-bold text-gray-900">
                                {
                                  hadith.collection
                                }
                              </h3>

                              <p className="mt-1 text-sm font-medium text-green-700">
                                Hadith{" "}
                                {
                                  hadith.hadithNumber
                                }
                              </p>
                            </div>
                          </div>

                          {hadith.topic && (
                            <div className="flex items-center gap-1 rounded-full bg-green-50 px-3 py-1.5 text-xs font-medium text-green-700">
                              <Tag size={13} />
                              {hadith.topic.name}
                            </div>
                          )}
                        </div>

                        <div className="mt-5 rounded-lg bg-gray-50 p-4">
                          <p className="whitespace-pre-wrap text-sm leading-7 text-gray-700">
                            {hadith.content}
                          </p>
                        </div>

                        <div className="mt-5">
                          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
                            <CalendarDays size={14} />
                            Used In
                          </p>

                          <div className="mt-3 flex flex-wrap gap-2">
                            {hadith.usages.length >
                            0 ? (
                              hadith.usages.map(
                                (usage) => (
                                  <span
                                    key={
                                      usage.id
                                    }
                                    className="rounded-md bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-600"
                                  >
                                    {
                                      usage
                                        .calendarYear
                                        .year
                                    }
                                  </span>
                                )
                              )
                            ) : (
                              <span className="text-sm text-gray-400">
                                No calendar usage
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  )}
                </div>
              </div>
            )}
          </div>
        )}
    </div>
  );
}

export default GlobalSearch;

