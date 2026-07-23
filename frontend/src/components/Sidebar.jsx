import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Search,
  CalendarDays,
  Tags,
  BookOpen,
  Library,
  Database,
  Settings,
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Global Search", path: "/search", icon: Search },
  { name: "Calendar Years", path: "/calendar-years", icon: CalendarDays },
  { name: "Topics", path: "/topics", icon: Tags },
  { name: "Qur'an Verses", path: "/quran-verses", icon: BookOpen },
  { name: "Hadith", path: "/hadith", icon: Library },
  { name: "Import & Export", path: "/import-export", icon: Database },
  { name: "Settings", path: "/settings", icon: Settings },
];

function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 h-screen w-64 border-r border-gray-200 bg-white">
      <div className="flex h-20 items-center border-b border-gray-200 px-6">
        <div>
          <h1 className="text-lg font-bold text-gray-900">
            Aya & Hadith Tracker
          </h1>
          <p className="text-xs text-gray-500">Islamic Content Manager</p>
        </div>
      </div>

      <nav className="p-4">
        <ul className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <li key={item.name}>
                <NavLink
                  to={item.path}
                  end={item.path === "/"}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                      isActive
                        ? "bg-green-50 text-green-700"
                        : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                    }`
                  }
                >
                  <Icon size={19} />
                  {item.name}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}

export default Sidebar;
