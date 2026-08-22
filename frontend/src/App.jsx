import { BrowserRouter, Routes, Route } from "react-router-dom";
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

function App() {
  return (
    <BrowserRouter>
      <Routes>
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
          <Route path="/calendar-years/:id" element={<CalendarYearDetails />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
