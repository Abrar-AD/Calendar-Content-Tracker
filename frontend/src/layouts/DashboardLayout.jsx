import { Outlet } from "react-router-dom";
import { useState } from "react";
import { Menu } from "lucide-react";
import Sidebar from "../components/Sidebar";

function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden bg-gray-50">
      {/* Mobile Header */}
      <div className="sticky top-0 z-30 flex h-16 mt-2 items-center justify-between rounded-b-2xl border-b border-gray-200 bg-white px-4 shadow-sm lg:hidden">
        <h1 className="text-lg font-bold text-green-900">
          Islamic Content Tracker
        </h1>

        <button
          onClick={() => setSidebarOpen(true)}
          className="rounded-xl border border-gray-200 bg-white p-2.5 transition-all duration-300 hover:border-green-200 hover:bg-green-50 hover:text-green-700 active:scale-95"
        >
          <Menu size={22} />
        </button>
      </div>

      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <main
        className="
    flex-1
    min-h-0
    px-4
    pt-4
    pb-4
    transition-all
    duration-300
    lg:ml-64
    lg:px-8
    lg:pt-8
    lg:pb-0
    overflow-y-auto scroll-area
  "
      >
        <Outlet />
      </main>
    </div>
  );
}

export default DashboardLayout;
