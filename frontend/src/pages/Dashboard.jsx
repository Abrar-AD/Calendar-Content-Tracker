import { useEffect, useState } from "react";
import axios from "axios";
import {
  BookOpen,
  Library,
  Tags,
  CalendarDays,
  Loader2,
} from "lucide-react";

const DASHBOARD_API = "http://localhost:5000/api/dashboard";

function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    try {
      setLoading(true);

      const response = await axios.get(DASHBOARD_API);

      setData(response.data);
    } catch (error) {
      console.error("Failed to load dashboard:", error);
      alert("Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2
          size={34}
          className="animate-spin text-green-700"
        />

        <span className="ml-3 text-gray-500">
          Loading dashboard...
        </span>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
        <p className="text-gray-500">
          Dashboard data could not be loaded.
        </p>
      </div>
    );
  }

  const stats = [
    {
      title: "Qur'an Verses",
      value: data.stats.totalQuranVerses,
      icon: BookOpen,
    },
    {
      title: "Hadith",
      value: data.stats.totalHadiths,
      icon: Library,
    },
    {
      title: "Topics",
      value: data.stats.totalTopics,
      icon: Tags,
    },
    {
      title: "Calendar Years",
      value: data.stats.totalCalendarYears,
      icon: CalendarDays,
    },
  ];

  return (
    <div className="space-y-8">

      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Dashboard
        </h1>

        <p className="mt-2 text-gray-500">
          Overview of your Qur'an and Hadith calendar database.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">

                <div>
                  <p className="text-sm font-medium text-gray-500">
                    {stat.title}
                  </p>

                  <p className="mt-3 text-3xl font-bold text-gray-900">
                    {stat.value}
                  </p>
                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-50 text-green-700">
                  <Icon size={24} />
                </div>

              </div>
            </div>
          );
        })}

      </div>

      {/* Recent Content */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

        {/* Recent Qur'an */}
        <div className="rounded-xl border border-gray-200 bg-white shadow-sm">

          <div className="flex items-center gap-3 border-b border-gray-100 p-6">
            <div className="rounded-lg bg-green-50 p-2 text-green-700">
              <BookOpen size={20} />
            </div>

            <div>
              <h2 className="font-bold text-gray-900">
                Recent Qur'an Verses
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                Recently added verses
              </p>
            </div>
          </div>

          <div className="divide-y divide-gray-100">

            {data.recentQuranVerses.length > 0 ? (

              data.recentQuranVerses.map((verse) => (

                <div
                  key={verse.id}
                  className="p-5"
                >

                  <div className="flex items-start justify-between gap-4">

                    <div>

                      <p className="font-semibold text-gray-900">
                        {verse.surahName}
                      </p>

                      <p className="mt-1 text-sm font-medium text-green-700">
                        Qur'an {verse.surahNumber}:{verse.ayahNumber}
                      </p>

                    </div>

                    {verse.topic && (
                      <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                        {verse.topic.name}
                      </span>
                    )}

                  </div>

                  <p className="mt-3 line-clamp-2 text-sm leading-6 text-gray-500">
                    {verse.content}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">

                    {verse.usages.map((usage) => (

                      <span
                        key={usage.id}
                        className="flex items-center gap-1 rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-500"
                      >
                        <CalendarDays size={11} />

                        {usage.calendarYear.year}
                      </span>

                    ))}

                  </div>

                </div>

              ))

            ) : (

              <div className="p-10 text-center text-sm text-gray-400">
                No Qur'an verses added yet.
              </div>

            )}

          </div>

        </div>

        {/* Recent Hadith */}
        <div className="rounded-xl border border-gray-200 bg-white shadow-sm">

          <div className="flex items-center gap-3 border-b border-gray-100 p-6">

            <div className="rounded-lg bg-green-50 p-2 text-green-700">
              <Library size={20} />
            </div>

            <div>
              <h2 className="font-bold text-gray-900">
                Recent Hadith
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                Recently added Hadith
              </p>
            </div>

          </div>

          <div className="divide-y divide-gray-100">

            {data.recentHadiths.length > 0 ? (

              data.recentHadiths.map((hadith) => (

                <div
                  key={hadith.id}
                  className="p-5"
                >

                  <div className="flex items-start justify-between gap-4">

                    <div>

                      <p className="font-semibold text-gray-900">
                        {hadith.collection}
                      </p>

                      <p className="mt-1 text-sm font-medium text-green-700">
                        Hadith {hadith.hadithNumber}
                      </p>

                    </div>

                    {hadith.topic && (
                      <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                        {hadith.topic.name}
                      </span>
                    )}

                  </div>

                  <p className="mt-3 line-clamp-2 text-sm leading-6 text-gray-500">
                    {hadith.content}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">

                    {hadith.usages.map((usage) => (

                      <span
                        key={usage.id}
                        className="flex items-center gap-1 rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-500"
                      >
                        <CalendarDays size={11} />

                        {usage.calendarYear.year}
                      </span>

                    ))}

                  </div>

                </div>

              ))

            ) : (

              <div className="p-10 text-center text-sm text-gray-400">
                No Hadith added yet.
              </div>

            )}

          </div>

        </div>

      </div>

    </div>
  );
}

export default Dashboard;

