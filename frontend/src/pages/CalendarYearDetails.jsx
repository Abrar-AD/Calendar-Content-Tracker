import { useEffect, useState, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../utils/api";
import AlertModal from "../components/AlertModal";
import {
  ArrowLeft,
  CalendarDays,
  BookOpen,
  Library,
  Loader2,
  Tag,
} from "lucide-react";

function CalendarYearDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [yearData, setYearData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedMonthId, setSelectedMonthId] = useState(null);
  const contentSectionRef = useRef(null);
  const hasInitializedMonth = useRef(false);

  const [alertModal, setAlertModal] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: "info",
  });

  useEffect(() => {
    if (!selectedMonthId) return;

    // First month selection on initial page load par scroll nahi karna
    if (!hasInitializedMonth.current) {
      hasInitializedMonth.current = true;
      return;
    }

    // Desktop par auto-scroll nahi karna
    if (window.innerWidth >= 768) return;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        contentSectionRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    });
  }, [selectedMonthId]);

  useEffect(() => {
    const fetchYearDetails = async () => {
      try {
        setLoading(true);

        const response = await api.get(`/api/calendar-years/${id}`);

        setYearData(response.data);

        // Automatically select first month
        if (response.data.months && response.data.months.length > 0) {
          setSelectedMonthId(response.data.months[0].id);
        }
      } catch (error) {
        console.error("Failed to load year details:", error);

        setAlertModal({
          isOpen: true,
          title: "Failed to Load",
          message: "Failed to load calendar year details.",
          type: "error",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchYearDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 size={34} className="animate-spin text-green-700" />

        <span className="ml-3 text-gray-500">Loading calendar year...</span>
      </div>
    );
  }

  if (!yearData) {
    return (
      <>
        <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
          <p className="text-gray-500">Calendar year not found.</p>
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
      </>
    );
  }

  const selectedMonth = yearData.months?.find(
    (month) => Number(month.id) === Number(selectedMonthId),
  );

  // Qur'an usages for selected month
  const monthQuranUsages =
    yearData.quranUsages?.filter(
      (usage) => Number(usage.calendarMonthId) === Number(selectedMonthId),
    ) || [];

  // Hadith usages for selected month
  const monthHadithUsages =
    yearData.hadithUsages?.filter(
      (usage) => Number(usage.calendarMonthId) === Number(selectedMonthId),
    ) || [];

  // Count content for each month
  const getMonthCounts = (monthId) => {
    const quranCount =
      yearData.quranUsages?.filter(
        (usage) => Number(usage.calendarMonthId) === Number(monthId),
      ).length || 0;

    const hadithCount =
      yearData.hadithUsages?.filter(
        (usage) => Number(usage.calendarMonthId) === Number(monthId),
      ).length || 0;

    return {
      quranCount,
      hadithCount,
      total: quranCount + hadithCount,
    };
  };

  return (
    <div className="space-y-8 pb-8">
      {/* Back Button */}
      <button
        onClick={() => navigate("/calendar-years")}
        className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-green-700 hover:scale-[1.02] cursor-pointer
active:scale-[0.98]
transition-all
duration-200
disabled:opacity-50
disabled:cursor-not-allowed"
      >
        <ArrowLeft size={18} />
        Back to Calendar Years
      </button>

      {/* Header */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-green-50 text-green-700">
            <CalendarDays size={28} />
          </div>

          <div>
            <p className="text-sm text-gray-500">Calendar Year</p>

            <h1 className="text-3xl font-bold text-gray-900">
              {yearData.year}
            </h1>
          </div>
        </div>

        {/* Overall Stats */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-lg bg-gray-50 p-4">
            <div className="flex items-center gap-2 text-gray-500">
              <BookOpen size={18} />
              Qur'an Usages
            </div>

            <p className="mt-2 text-2xl font-bold text-gray-900">
              {yearData.quranUsages?.length || 0}
            </p>
          </div>

          <div className="rounded-lg bg-gray-50 p-4">
            <div className="flex items-center gap-2 text-gray-500">
              <Library size={18} />
              Hadith Usages
            </div>

            <p className="mt-2 text-2xl font-bold text-gray-900">
              {yearData.hadithUsages?.length || 0}
            </p>
          </div>

          <div className="rounded-lg bg-gray-50 p-4">
            <div className="flex items-center gap-2 text-gray-500">
              <CalendarDays size={18} />
              Months
            </div>

            <p className="mt-2 text-2xl font-bold text-gray-900">
              {yearData.months?.length || 0}
            </p>
          </div>
        </div>
      </div>

      {/* Month Selection */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-4">
          <h2 className="text-lg font-bold text-gray-900">Select Month</h2>

          <p className="mt-1 text-sm text-gray-500">
            Select a month to view its Qur'an verses and Hadith.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {yearData.months?.map((month) => {
            const counts = getMonthCounts(month.id);

            const isSelected = Number(selectedMonthId) === Number(month.id);

            return (
              <button
                key={month.id}
                onClick={() => setSelectedMonthId(month.id)}
                className={`rounded-xl border p-3 text-left transition hover:scale-[1.02]
active:scale-[0.98]
transition-all
duration-200
disabled:opacity-50
disabled:cursor-not-allowed cursor-pointer ${
                  isSelected
                    ? "border-green-600 bg-green-50 ring-1 ring-green-600"
                    : "border-gray-200 bg-white hover:border-green-300 hover:bg-green-50/50 "
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-sm font-semibold ${
                      isSelected ? "text-green-800" : "text-gray-800"
                    }`}
                  >
                    {month.name}
                  </span>

                  {counts.total > 0 && (
                    <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-green-100 px-1.5 text-xs font-semibold text-green-700">
                      {counts.total}
                    </span>
                  )}
                </div>

                <p className="mt-2 text-xs text-gray-500">
                  {counts.quranCount} Qur'an · {counts.hadithCount} Hadith
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Month Header */}
      {selectedMonth && (
        <div
          ref={contentSectionRef}
          className="flex items-center gap-3 scroll-mt-4"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-50 text-green-700">
            <CalendarDays size={20} />
          </div>

          <div>
            <p className="text-sm text-gray-500">Viewing content for</p>

            <h2 className="text-2xl font-bold text-gray-900">
              {selectedMonth.name} {yearData.year}
            </h2>
          </div>
        </div>
      )}

      {/* Qur'an Verses */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <BookOpen size={21} className="text-green-700" />

          <h2 className="text-xl font-bold text-gray-900">Qur'an Verses</h2>

          <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700">
            {monthQuranUsages.length}
          </span>
        </div>

        {monthQuranUsages.length > 0 ? (
          <div className="space-y-4">
            {monthQuranUsages.map((usage) => {
              const verse = usage.quranVerse;

              return (
                <div
                  key={usage.id}
                  className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row">
                    <div>
                      <h3 className="font-bold text-gray-900">
                        {verse.surahName}
                      </h3>

                      <p className="mt-1 text-sm font-medium text-green-700">
                        Qur'an {verse.surahNumber}:{verse.ayahNumber}
                      </p>
                    </div>

                    {verse.topic && (
                      <span className="flex h-fit items-center gap-1 rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                        <Tag size={12} />
                        {verse.topic.name}
                      </span>
                    )}
                  </div>

                  <div className="mt-4 rounded-lg bg-gray-50 p-4">
                    <p className="whitespace-pre-wrap text-sm leading-7 text-gray-700">
                      {verse.content}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
            <BookOpen size={32} className="mx-auto text-gray-300" />

            <p className="mt-3 text-sm text-gray-400">
              No Qur'an verses used in {selectedMonth?.name || "this month"}{" "}
              {yearData.year}.
            </p>
          </div>
        )}
      </div>

      {/* Hadith */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Library size={21} className="text-green-700" />

          <h2 className="text-xl font-bold text-gray-900">Hadith</h2>

          <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700">
            {monthHadithUsages.length}
          </span>
        </div>

        {monthHadithUsages.length > 0 ? (
          <div className="space-y-4">
            {monthHadithUsages.map((usage) => {
              const hadith = usage.hadith;

              return (
                <div
                  key={usage.id}
                  className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row">
                    <div>
                      <h3 className="font-bold text-gray-900">
                        {hadith.collection}
                      </h3>

                      <p className="mt-1 text-sm font-medium text-green-700">
                        Hadith {hadith.hadithNumber}
                      </p>
                    </div>

                    {hadith.topic && (
                      <span className="flex h-fit items-center gap-1 rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                        <Tag size={12} />
                        {hadith.topic.name}
                      </span>
                    )}
                  </div>

                  <div className="mt-4 rounded-lg bg-gray-50 p-4">
                    <p className="whitespace-pre-wrap text-sm leading-7 text-gray-700">
                      {hadith.content}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
            <Library size={32} className="mx-auto text-gray-300" />

            <p className="mt-3 text-sm text-gray-400">
              No Hadith used in {selectedMonth?.name || "this month"}{" "}
              {yearData.year}.
            </p>
          </div>
        )}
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

export default CalendarYearDetails;
