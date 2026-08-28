import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import DashboardLayout from "./layouts/DashboardLayout";
import Dashboard from "./pages/Dashboard";
import GlobalSearch from "./pages/GlobalSearch";
import CalendarYears from "./pages/CalendarYears";
import Topics from "./pages/Topics";
import TopicDetails from "./pages/TopicDetails";
import QuranVerses from "./pages/QuranVerses";
import Hadith from "./pages/Hadith";
import ImportExport from "./pages/ImportExport";
import Settings from "./pages/Settings";
import CalendarYearDetails from "./pages/CalendarYearDetails";
import Login from "./pages/Login";
import ProtectedRoute from "./routes/ProtectedRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/search" element={<GlobalSearch />} />
            <Route path="/calendar-years" element={<CalendarYears />} />
            <Route path="/topics" element={<Topics />} />
            <Route path="/topics/:id" element={<TopicDetails />} />
            <Route path="/quran-verses" element={<QuranVerses />} />
            <Route path="/hadith" element={<Hadith />} />
            <Route path="/import-export" element={<ImportExport />} />
            <Route path="/settings" element={<Settings />} />
            <Route
              path="/calendar-years/:id"
              element={<CalendarYearDetails />}
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
