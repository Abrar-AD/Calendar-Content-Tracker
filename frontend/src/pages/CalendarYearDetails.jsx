import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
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

  useEffect(() => {
    const fetchYearDetails = async () => {
      try {
        setLoading(true);

        const response = await axios.get(
          `http://localhost:5000/api/calendar-years/${id}`
        );

        setYearData(response.data);
      } catch (error) {
        console.error(
          "Failed to load year details:",
          error
        );

        alert("Failed to load calendar year details.");
      } finally {
        setLoading(false);
      }
    };

    fetchYearDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2
          size={34}
          className="animate-spin text-green-700"
        />

        <span className="ml-3 text-gray-500">
          Loading calendar year...
        </span>
      </div>
    );
  }

  if (!yearData) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
        <p className="text-gray-500">
          Calendar year not found.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">

      {/* Back Button */}
      <button
        onClick={() => navigate("/calendar-years")}
        className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-green-700"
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
            <p className="text-sm text-gray-500">
              Calendar Year
            </p>

            <h1 className="text-3xl font-bold text-gray-900">
              {yearData.year}
            </h1>
          </div>

        </div>

        {/* Stats */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">

          <div className="rounded-lg bg-gray-50 p-4">

            <div className="flex items-center gap-2 text-gray-500">
              <BookOpen size={18} />
              Qur'an Verses
            </div>

            <p className="mt-2 text-2xl font-bold text-gray-900">
              {yearData.quranUsages.length}
            </p>

          </div>

          <div className="rounded-lg bg-gray-50 p-4">

            <div className="flex items-center gap-2 text-gray-500">
              <Library size={18} />
              Hadith
            </div>

            <p className="mt-2 text-2xl font-bold text-gray-900">
              {yearData.hadithUsages.length}
            </p>

          </div>

        </div>

      </div>

      {/* Qur'an Verses */}
      <div className="space-y-4">

        <div className="flex items-center gap-2">
          <BookOpen
            size={21}
            className="text-green-700"
          />

          <h2 className="text-xl font-bold text-gray-900">
            Qur'an Verses
          </h2>

          <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700">
            {yearData.quranUsages.length}
          </span>
        </div>

        {yearData.quranUsages.length > 0 ? (

          <div className="space-y-4">

            {yearData.quranUsages.map((usage) => {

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
                        Qur'an {verse.surahNumber}:
                        {verse.ayahNumber}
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

          <div className="rounded-xl border border-gray-200 bg-white p-10 text-center text-sm text-gray-400">
            No Qur'an verses used in this calendar year.
          </div>

        )}

      </div>

      {/* Hadith */}
      <div className="space-y-4">

        <div className="flex items-center gap-2">

          <Library
            size={21}
            className="text-green-700"
          />

          <h2 className="text-xl font-bold text-gray-900">
            Hadith
          </h2>

          <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700">
            {yearData.hadithUsages.length}
          </span>

        </div>

        {yearData.hadithUsages.length > 0 ? (

          <div className="space-y-4">

            {yearData.hadithUsages.map((usage) => {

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

          <div className="rounded-xl border border-gray-200 bg-white p-10 text-center text-sm text-gray-400">
            No Hadith used in this calendar year.
          </div>

        )}

      </div>

    </div>
  );
}

export default CalendarYearDetails;

