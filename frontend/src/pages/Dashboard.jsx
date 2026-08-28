import { useEffect, useState } from "react";
import api from "../utils/api";
import AlertModal from "../components/AlertModal";
import {
  BookOpen,
  Library,
  Tags,
  CalendarDays,
  Loader2,
  CircleOff,
} from "lucide-react";

function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [alertModal, setAlertModal] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: "info",
  });

  const fetchDashboard = async () => {
    try {
      setLoading(true);

      const response = await api.get("/api/dashboard");

      setData(response.data);
    } catch (error) {
      console.error("Failed to load dashboard:", error);
      setAlertModal({
        isOpen: true,
        title: "Failed to Load",
        message: "Failed to load dashboard data.",
        type: "error",
      });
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
        <Loader2 size={34} className="animate-spin text-green-700" />

        <span className="ml-3 text-gray-500">Loading dashboard...</span>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
        <p className="text-gray-500">Dashboard data could not be loaded.</p>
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
    {
      title: "Unused Qur'an",
      value: data.stats.totalUnusedQuranVerses,
      icon: CircleOff,
    },
    {
      title: "Unused Hadith",
      value: data.stats.totalUnusedHadiths,
      icon: CircleOff,
    },
  ];

  return (
    <div className="space-y-8 pb-4">
      {/* Header */}
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">
            Dashboard
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Overview of your Qur'an and Hadith calendar database.
          </p>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 cursor-pointer">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="group rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:border-green-200"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="h-10 flex items-start text-sm font-semibold uppercase tracking-wide text-gray-500">
                    {stat.title}
                  </p>

                  <p className="mt-4 min-h-[48px] flex items-end text-4xl font-bold tracking-tight text-gray-900">
                    {stat.value.toLocaleString()}
                  </p>
                </div>

                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-green-100 text-green-700 transition-colors duration-300 group-hover:bg-green-700 group-hover:text-white">
                  <Icon size={26} strokeWidth={2} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Content */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Recent Qur'an */}
        <div className="rounded-2xl border border-gray-200 bg-white shadow-sm transition-all duration-300 hover:border-green-200 hover:shadow-lg">
          <div className="flex items-center gap-4 border-b border-gray-100 px-6 py-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-100 text-green-700">
              <BookOpen size={20} />
            </div>

            <div>
              <h2 className="font-bold text-gray-900">Recent Qur'an Verses</h2>

              <p className="mt-1 text-xs text-gray-500">
                Recently added verses
              </p>
            </div>
          </div>

          <div className="max-h-[600px] divide-y divide-gray-100 overflow-y-auto">
            {data.recentQuranVerses.length > 0 ? (
              data.recentQuranVerses.map((verse) => (
                <div
                  key={verse.id}
                  className="group cursor-pointer p-5 transition-all duration-300 hover:bg-gray-50"
                >
                  <div className="group flex items-start justify-between gap-4">
                    <div>
                      <p className="text-base font-semibold text-gray-900 transition-colors duration-300 group-hover:text-green-700">
                        {verse.surahName}
                      </p>

                      <p className="mt-1 text-sm font-semibold text-green-700">
                        Qur'an {verse.surahNumber}:{verse.ayahNumber}
                      </p>
                    </div>

                    {verse.topic && (
                      <span className="rounded-full border border-green-200 bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                        {verse.topic.name}
                      </span>
                    )}
                  </div>

                  <p className="mt-3 line-clamp-3 text-sm leading-7 text-gray-600">
                    {verse.content}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {verse.usages.map((usage) => (
                      <span
                        key={usage.id}
                        className="flex items-center gap-1 rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-1.5 text-xs font-medium text-gray-600"
                      >
                        <CalendarDays size={11} />

                        {usage.calendarMonth
                          ? `${usage.calendarMonth.name} ${usage.calendarYear.year}`
                          : usage.calendarYear.year}
                      </span>
                    ))}
                  </div>
                </div>
              ))
            ) : (
              <div className="flex min-h-[220px] items-center justify-center p-10 text-center text-sm text-gray-400">
                No Qur'an verses added yet.
              </div>
            )}
          </div>
        </div>

        {/* Recent Hadith */}
        <div className="rounded-2xl border border-gray-200 bg-white shadow-sm transition-all duration-300 hover:border-green-200 hover:shadow-lg">
          <div className="flex items-center gap-3 border-b border-gray-100 p-6">
            <div className="rounded-lg bg-green-50 p-2 text-green-700">
              <Library size={20} />
            </div>

            <div>
              <h2 className="font-bold text-gray-900">Recent Hadith</h2>

              <p className="mt-1 text-xs text-gray-500">
                Recently added Hadith
              </p>
            </div>
          </div>

          <div className="max-h-[600px] divide-y divide-gray-100 overflow-y-auto">
            {data.recentHadiths.length > 0 ? (
              data.recentHadiths.map((hadith) => (
                <div
                  key={hadith.id}
                  className="group cursor-pointer p-5 transition-all duration-300 hover:bg-gray-50"
                >
                  <div className="group flex items-start justify-between gap-4">
                    <div>
                      <p className="text-base font-semibold text-gray-900 transition-colors duration-300 group-hover:text-green-700">
                        {hadith.collection}
                      </p>

                      <p className="mt-1 text-sm font-semibold text-green-700">
                        Hadith {hadith.hadithNumber}
                      </p>
                    </div>

                    {hadith.topic && (
                      <span className="rounded-full border border-green-200 bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                        {hadith.topic.name}
                      </span>
                    )}
                  </div>

                  <p className="mt-3 line-clamp-3 text-sm leading-7 text-gray-600">
                    {hadith.content}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {hadith.usages.map((usage) => (
                      <span
                        key={usage.id}
                        className="flex items-center gap-1 rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-1.5 text-xs font-medium text-gray-600"
                      >
                        <CalendarDays size={11} />

                        {usage.calendarMonth
                          ? `${usage.calendarMonth.name} ${usage.calendarYear.year}`
                          : usage.calendarYear.year}
                      </span>
                    ))}
                  </div>
                </div>
              ))
            ) : (
              <div className="flex min-h-[220px] items-center justify-center p-10 text-center text-sm text-gray-400">
                No Hadith added yet.
              </div>
            )}
          </div>
        </div>
      </div>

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

export default Dashboard;
