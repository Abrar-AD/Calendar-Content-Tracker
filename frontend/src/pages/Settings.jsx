import { useEffect, useState } from "react";
import axios from "axios";

import {
  Settings as SettingsIcon,
  Database,
  Info,
  Monitor,
  BookOpen,
  Library,
  Calendar,
  Tag,
  Loader2,
  CircleOff,
  Code2,
  Server,
  UserRound,
} from "lucide-react";

const APP_VERSION = import.meta.env.VITE_APP_VERSION || "1.0.0";

const DASHBOARD_API = `${import.meta.env.VITE_API_URL}/api/dashboard`;

function Settings() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState("light");

  const fetchDashboard = async () => {
    try {
      setLoading(true);

      const response = await axios.get(DASHBOARD_API);

      setData(response.data);
    } catch (error) {
      console.error("Failed to load dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";

    setTheme(newTheme);

    localStorage.setItem("theme", newTheme);

    document.documentElement.classList.toggle("dark", newTheme === "dark");
  };

  useEffect(() => {
    fetchDashboard();

    const savedTheme = localStorage.getItem("theme") || "light";

    setTheme(savedTheme);

    document.documentElement.classList.toggle("dark", savedTheme === "dark");
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 size={34} className="animate-spin text-green-700" />
        <span className="ml-3 text-gray-500">Loading settings...</span>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-4">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">About</h1>

        <p className="mt-2 text-gray-500">
          Application information, technology stack, and database overview.
        </p>
      </div>

      {/* General */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-green-50 p-3 text-green-700">
            <Info size={22} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-gray-900">General</h2>
            <p className="mt-1 text-sm text-gray-500">
              Basic application information.
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-lg border border-gray-200 p-4">
            <p className="text-xs uppercase text-gray-400">Application</p>
            <p className="mt-2 font-semibold">Islamic Content Tracking App</p>
          </div>

          <div className="rounded-lg border border-gray-200 p-4">
            <p className="text-xs uppercase text-gray-400">Version</p>
            <p className="mt-2 font-semibold">v{APP_VERSION}</p>
          </div>

          <div className="rounded-lg border border-gray-200 p-4">
            <p className="text-xs uppercase text-gray-400">Environment</p>
            <div className="mt-2 flex items-center gap-2">
              <Monitor size={16} />
              <span className="font-semibold">Development</span>
            </div>
          </div>

          <div className="rounded-lg border border-gray-200 p-4">
            <p className="text-xs uppercase text-gray-400">Theme</p>

            <div className="mt-3 flex items-center justify-between">
              <span className="font-semibold">
                {theme === "dark" ? "Dark" : "Light"}
              </span>

              <button
                onClick={toggleTheme}
                className={` cursor-pointer relative h-7 w-14 rounded-full transition-colors duration-300 active:scale-[0.98]
transition-all
duration-200
disabled:opacity-50
disabled:cursor-not-allowed ${
                  theme === "dark" ? "bg-green-600" : "bg-gray-300"
                }`}
              >
                <span
                  className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all duration-300 ${
                    theme === "dark" ? "left-8" : "left-1"
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Database */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-green-50 p-3 text-green-700">
            <Database size={22} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-gray-900">Database</h2>
            <p className="mt-1 text-sm text-gray-500">
              Current application modules.
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6 cursor-pointer">
          <div className="rounded-lg border border-gray-200 p-4 text-center transition-all duration-300 hover:-translate-y-1 hover:border-green-200 hover:shadow-md">
            <BookOpen className="mx-auto text-green-700" />
            <p className="mt-3 font-medium">Qur'an</p>
            <p className="mt-2 text-2xl font-bold text-gray-900">
              {(data?.stats?.totalQuranVerses ?? 0).toLocaleString()}
            </p>
          </div>

          <div className="rounded-lg border border-gray-200 p-4 text-center transition-all duration-300 hover:-translate-y-1 hover:border-green-200 hover:shadow-md">
            <Library className="mx-auto text-green-700" />
            <p className="mt-3 font-medium">Hadith</p>
            <p className="mt-2 text-2xl font-bold text-gray-900">
              {(data?.stats?.totalHadiths ?? 0).toLocaleString()}
            </p>
          </div>

          <div className="rounded-lg border border-gray-200 p-4 text-center transition-all duration-300 hover:-translate-y-1 hover:border-green-200 hover:shadow-md">
            <Calendar className="mx-auto text-green-700" />
            <p className="mt-3 font-medium">Calendar</p>
            <p className="mt-2 text-2xl font-bold text-gray-900">
              {(data?.stats?.totalCalendarYears ?? 0).toLocaleString()}
            </p>
          </div>

          <div className="rounded-lg border border-gray-200 p-4 text-center transition-all duration-300 hover:-translate-y-1 hover:border-green-200 hover:shadow-md">
            <Tag className="mx-auto text-green-700" />
            <p className="mt-3 font-medium">Topics</p>
            <p className="mt-1 text-2xl font-bold text-gray-900">
              {(data?.stats?.totalTopics ?? 0).toLocaleString()}
            </p>
          </div>
          <div className="rounded-lg border border-gray-200 p-4 text-center transition-all duration-300 hover:-translate-y-1 hover:border-green-200 hover:shadow-md">
            <CircleOff className="mx-auto text-green-700" />

            <p className="mt-3 font-medium">Unused Qur'an</p>

            <p className="mt-2 text-2xl font-bold text-gray-900">
              {(data?.stats?.totalUnusedQuranVerses ?? 0).toLocaleString()}
            </p>
          </div>

          <div className="rounded-lg border border-gray-200 p-4 text-center transition-all duration-300 hover:-translate-y-1 hover:border-green-200 hover:shadow-md">
            <CircleOff className="mx-auto text-green-700" />

            <p className="mt-3 font-medium">Unused Hadith</p>

            <p className="mt-2 text-2xl font-bold text-gray-900">
              {(data?.stats?.totalUnusedHadiths ?? 0).toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      {/* About */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm cursor-pointer">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-green-50 p-3 text-green-700">
            <Info size={22} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-gray-900">Technology & Development</h2>
            <p className="mt-1 text-sm text-gray-500">
              Technology stack and application development details.
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Frontend */}
          <div className="group rounded-xl border border-gray-200 bg-gray-50 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-green-200 hover:bg-white hover:shadow-md">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-green-50 p-3 text-green-700">
                <Code2 size={20} />
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                  Frontend
                </p>

                <p className="mt-1 font-semibold text-gray-900">
                  React + Tailwind CSS
                </p>
              </div>
            </div>

            <p className="mt-4 text-sm leading-6 text-gray-500">
              Modern responsive user interface built with React and Tailwind
              CSS.
            </p>
          </div>

          {/* Backend */}
          <div className="group rounded-xl border border-gray-200 bg-gray-50 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-green-200 hover:bg-white hover:shadow-md">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-green-50 p-3 text-green-700">
                <Server size={20} />
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                  Backend
                </p>

                <p className="mt-1 font-semibold text-gray-900">Express.js</p>
              </div>
            </div>

            <p className="mt-4 text-sm leading-6 text-gray-500">
              REST API powered by Express.js for managing application data and
              operations.
            </p>
          </div>

          {/* Database */}
          <div className="group rounded-xl border border-gray-200 bg-gray-50 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-green-200 hover:bg-white hover:shadow-md">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-green-50 p-3 text-green-700">
                <Database size={20} />
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                  Database
                </p>

                <p className="mt-1 font-semibold text-gray-900">
                  PostgreSQL + Prisma
                </p>
              </div>
            </div>

            <p className="mt-4 text-sm leading-6 text-gray-500">
              Structured database management using PostgreSQL with Prisma ORM.
            </p>
          </div>

          {/* Developer */}
          <div className="group rounded-xl border border-gray-200 bg-gray-50 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-green-200 hover:bg-white hover:shadow-md">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-green-50 p-3 text-green-700">
                <UserRound size={20} />
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                  Developer
                </p>

                <p className="mt-1 font-semibold text-gray-900">Abrar</p>
              </div>
            </div>

            <p className="mt-4 text-sm leading-6 text-gray-500">
              Designed and developed for managing Qur'an, Hadith, topics, and
              Islamic calendar content.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Settings;
