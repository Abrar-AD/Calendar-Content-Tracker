import { NavLink, useNavigate } from "react-router-dom";
import { X } from "lucide-react";
import api from "../utils/api";
import {
  LayoutDashboard,
  Search,
  CalendarDays,
  Tags,
  BookOpen,
  Library,
  Database,
  Info,
  LogOut,
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Global Search", path: "/search", icon: Search },
  { name: "Calendar Years", path: "/calendar-years", icon: CalendarDays },
  { name: "Topics", path: "/topics", icon: Tags },
  { name: "Qur'an Verses", path: "/quran-verses", icon: BookOpen },
  { name: "Hadith", path: "/hadith", icon: Library },
  { name: "Import & Export", path: "/import-export", icon: Database },
  { name: "About", path: "/settings", icon: Info },
];

function Sidebar({ isOpen, onClose }) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await api.post("/api/auth/logout");
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      onClose();
      navigate("/login", { replace: true });
    }
  };

  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px] lg:hidden"
        />
      )}

      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-64 flex-col border-r border-gray-200 bg-white shadow-xl transform-gpu transition-transform duration-500 ease-in-out ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="relative border-b border-gray-200 bg-gradient-to-r from-green-50 to-white px-4 py-4">
          {/* Mobile Close Button */}
          <button
            onClick={onClose}
            className="absolute right-3 top-3 rounded-xl p-2 transition hover:bg-green-100 hover:text-green-700 lg:hidden"
          >
            <X size={20} />
          </button>

          <div className="flex flex-col items-center">
            <img
              src="/IRECCalender.png"
              alt="IREC"
              className="h-30 cursor-pointer w-auto object-contain select-none"
              draggable={false}
            />
          </div>
        </div>
        <nav className="min-h-0 flex-1 overflow-y-auto px-4 pt-5 pb-4">
          <ul className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;

              return (
                <li
                  key={item.name}
                  className="relative overflow-hidden rounded-xl"
                >
                  <NavLink
                    to={item.path}
                    end={item.path === "/"}
                    onClick={() => {
                      if (window.innerWidth < 1024) {
                        onClose();
                      }
                    }}
                  >
                    {({ isActive }) => (
                      <div
                        className={`relative group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-300 hover:translate-x-1 ${
                          isActive
                            ? "bg-green-50 text-green-700 shadow-sm ring-1 ring-green-100"
                            : "text-gray-600 hover:bg-green-50 hover:text-green-700"
                        }`}
                      >
                        {isActive && (
                          <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-green-600" />
                        )}

                        <Icon
                          size={19}
                          className="transition-transform duration-300 group-hover:scale-110"
                        />

                        {item.name}
                      </div>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="shrink-0 border-t border-gray-200 px-4 pb-4 bg-white lg:static sticky bottom-0">
          <button
            onClick={handleLogout}
            className="group flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-gray-600 transition-all duration-300 hover:translate-x-1 hover:bg-red-50 hover:text-red-600"
          >
            <LogOut
              size={19}
              className="transition-transform duration-300 group-hover:scale-110"
            />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
