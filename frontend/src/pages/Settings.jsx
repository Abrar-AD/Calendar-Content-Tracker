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
} from "lucide-react";

const APP_VERSION = import.meta.env.VITE_APP_VERSION || "1.0.0";

const DASHBOARD_API = "http://localhost:5000/api/dashboard";

function Settings() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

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
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>

        <p className="mt-2 text-gray-500">
          Manage application information and database details.
        </p>
      </div>

      {/* General */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-green-50 p-3 text-green-700">
            <SettingsIcon size={22} />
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
            <p className="mt-2 font-semibold">Aya & Hadith Tracker</p>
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

        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          <div className="rounded-lg border border-gray-200 p-4 text-center">
            <BookOpen className="mx-auto text-green-700" />
            <p className="mt-3 font-medium">Qur'an</p>
            <p className="mt-2 text-2xl font-bold text-gray-900">
              {(data?.stats?.totalQuranVerses ?? 0).toLocaleString()}
            </p>
          </div>

          <div className="rounded-lg border border-gray-200 p-4 text-center">
            <Library className="mx-auto text-green-700" />
            <p className="mt-3 font-medium">Hadith</p>
            <p className="mt-2 text-2xl font-bold text-gray-900">
              {(data?.stats?.totalHadiths ?? 0).toLocaleString()}
            </p>
          </div>

          <div className="rounded-lg border border-gray-200 p-4 text-center">
            <Calendar className="mx-auto text-green-700" />
            <p className="mt-3 font-medium">Calendar</p>
            <p className="mt-2 text-2xl font-bold text-gray-900">
              {(data?.stats?.totalCalendarYears ?? 0).toLocaleString()}
            </p>
          </div>

          <div className="rounded-lg border border-gray-200 p-4 text-center">
            <Tag className="mx-auto text-green-700" />
            <p className="mt-3 font-medium">Topics</p>
            <p className="mt-1 text-2xl font-bold text-gray-900">
              {(data?.stats?.totalTopics ?? 0).toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      {/* About */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-green-50 p-3 text-green-700">
            <Info size={22} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-gray-900">About</h2>
            <p className="mt-1 text-sm text-gray-500">
              Application information.
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-3 text-sm">
          <div className="flex justify-between border-b pb-2">
            <span className="text-gray-500">Frontend</span>
            <span className="font-medium">React + Tailwind CSS</span>
          </div>

          <div className="flex justify-between border-b pb-2">
            <span className="text-gray-500">Backend</span>
            <span className="font-medium">Express.js</span>
          </div>

          <div className="flex justify-between border-b pb-2">
            <span className="text-gray-500">Database</span>
            <span className="font-medium">PostgreSQL + Prisma</span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-500">Developer</span>
            <span className="font-medium">Abrar</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Settings;
