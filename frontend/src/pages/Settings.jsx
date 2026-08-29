import { useEffect, useState } from "react";
import api from "../utils/api";
import { useNavigate } from "react-router-dom";
import {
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
  LogOut,
} from "lucide-react";

const APP_VERSION = import.meta.env.VITE_APP_VERSION || "1.0.0";

const DASHBOARD_API = "/api/dashboard";

function Settings() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await api.post("/api/auth/logout");
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      navigate("/login", { replace: true });
    }
  };

  const fetchDashboard = async () => {
    try {
      setLoading(true);

      const response = await api.get(DASHBOARD_API);

      setData(response.data);
    } catch (error) {
      console.error("Failed to load dashboard:", error);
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

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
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
            <h2 className="text-lg font-bold text-gray-900">
              Technology & Development
            </h2>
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
      {/* Mobile Logout */}
      <div className="lg:hidden">
        <button
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-4 text-sm font-medium text-red-600 transition-all duration-300 hover:bg-red-100"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </div>
  );
}

export default Settings;
