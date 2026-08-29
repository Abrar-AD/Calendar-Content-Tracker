const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const authenticateToken = require("./middleware/auth");
require("dotenv").config();

const prisma = require("./lib/prisma");
const calendarYearRoutes = require("./routes/calendarYears");
const topicRoutes = require("./routes/topics");
const quranVerseRoutes = require("./routes/quranVerses");
const hadithRoutes = require("./routes/hadith");
const searchRoutes = require("./routes/search");
const dashboardRoutes = require("./routes/dashboard");
const importExportRoutes = require("./routes/importExport");
const authRoutes = require("./routes/auth");

const app = express();
const PORT = process.env.PORT || 5000;

// ==========================================
// CORS
// ==========================================

const allowedOrigins = [
  "http://localhost:5173",
  "http://192.168.0.102:5173",
  "https://calendar-content-tracker.vercel.app",
];

app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests without an Origin header
      if (!origin) {
        return callback(null, true);
      }

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.options("*", cors());

// ==========================================
// MIDDLEWARE
// ==========================================

app.use(express.json({ limit: "50mb" }));
app.use(cookieParser());

// ==========================================
// AUTH
// ==========================================

app.use("/api/auth", authRoutes);

// ==========================================
// PROTECTED ROUTES
// ==========================================

app.use(
  "/api/calendar-years",
  authenticateToken,
  calendarYearRoutes,
);

app.use(
  "/api/topics",
  authenticateToken,
  topicRoutes,
);

app.use(
  "/api/quran-verses",
  authenticateToken,
  quranVerseRoutes,
);

app.use(
  "/api/hadith",
  authenticateToken,
  hadithRoutes,
);

app.use(
  "/api/search",
  authenticateToken,
  searchRoutes,
);

app.use(
  "/api/dashboard",
  authenticateToken,
  dashboardRoutes,
);

app.use(
  "/api/import-export",
  authenticateToken,
  importExportRoutes,
);

// ==========================================
// ROOT
// ==========================================

app.get("/", (req, res) => {
  res.json({
    message: "Aya & Hadith Tracker API is running",
  });
});

// ==========================================
// DATABASE TEST
// ==========================================

app.get("/api/test-db", authenticateToken, async (req, res) => {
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

// ==========================================
// START SERVER
// ==========================================

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});