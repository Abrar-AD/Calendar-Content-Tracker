const express = require("express");
const prisma = require("../lib/prisma");

const router = express.Router();

// GET Dashboard Statistics
router.get("/", async (req, res) => {
  try {
    const [
      totalQuranVerses,
      totalHadiths,
      totalTopics,
      totalCalendarYears,
      recentQuranVerses,
      recentHadiths,
    ] = await Promise.all([
      prisma.quranVerse.count(),
      prisma.hadith.count(),
      prisma.topic.count(),
      prisma.calendarYear.count(),

      // Recent Qur'an Verses
      prisma.quranVerse.findMany({
        take: 5,

        orderBy: {
          createdAt: "desc",
        },

        include: {
          topic: true,

          usages: {
            include: {
              calendarYear: true,
              calendarMonth: true,
            },
          },
        },
      }),

      // Recent Hadith
      prisma.hadith.findMany({
        take: 5,

        orderBy: {
          createdAt: "desc",
        },

        include: {
          topic: true,

          usages: {
            include: {
              calendarYear: true,
              calendarMonth: true,
            },
          },
        },
      }),
    ]);

    res.json({
      stats: {
        totalQuranVerses,
        totalHadiths,
        totalTopics,
        totalCalendarYears,
      },

      recentQuranVerses,
      recentHadiths,
    });
  } catch (error) {
    console.error("Dashboard Error:", error);

    res.status(500).json({
      message: "Failed to load dashboard data",
      error: error.message,
    });
  }
});

module.exports = router;