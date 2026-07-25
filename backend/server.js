const express = require("express");
const cors = require("cors");
require("dotenv").config();

const prisma = require("./lib/prisma");
const calendarYearRoutes = require("./routes/calendarYears");
const topicRoutes = require("./routes/topics");
const quranVerseRoutes = require("./routes/quranVerses");
const hadithRoutes = require("./routes/hadith");
const searchRoutes = require("./routes/search");
const dashboardRoutes = require("./routes/dashboard");
const importExportRoutes = require("./routes/importExport");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use("/api/calendar-years", calendarYearRoutes);
app.use("/api/topics", topicRoutes);
app.use("/api/quran-verses", quranVerseRoutes);
app.use("/api/hadith", hadithRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/import-export", importExportRoutes);

app.get("/", (req, res) => {
  res.json({
    message: "Aya & Hadith Tracker API is running",
  });
});

// Database test
app.get("/api/test-db", async (req, res) => {
  try {
    const topics = await prisma.topic.findMany();

    res.json({
      success: true,
      message: "Database connected successfully",
      topics,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Database connection failed",
      error: error.message,
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
