const express = require("express");
const prisma = require("../lib/prisma");

const router = express.Router();

let dashboardCache = null;
let dashboardCacheTime = 0;

const DASHBOARD_CACHE_TTL = 15000;

// GET Dashboard Statistics
router.get("/", async (req, res) => {
  try {
    const now = Date.now();

    // Return cached dashboard data
    if (dashboardCache && now - dashboardCacheTime < DASHBOARD_CACHE_TTL) {
      return res.json(dashboardCache);
    }

    const [
      totalQuranVerses,
      totalHadiths,
      totalTopics,
      totalCalendarYears,
      totalUnusedQuranVerses,
      totalUnusedHadiths,
      recentQuranVerses,
      recentHadiths,
    ] = await Promise.all([
      prisma.quranVerse.count(),
      prisma.hadith.count(),
      prisma.topic.count(),
      prisma.calendarYear.count(),

      prisma.quranVerse.count({
        where: {
          usages: {
            none: {},
          },
        },
      }),

      prisma.hadith.count({
        where: {
          usages: {
            none: {},
          },
        },
      }),

      // Recent Qur'an Verses
      prisma.quranVerse.findMany({
        take: 5,
        orderBy: {
          createdAt: "desc",
        },
        select: {
          id: true,
          surahName: true,
          surahNumber: true,
          ayahNumber: true,
          content: true,
          createdAt: true,

          topic: {
            select: {
              id: true,
              name: true,
            },
          },

          usages: {
            select: {
              id: true,

              calendarYear: {
                select: {
                  year: true,
                },
              },

              calendarMonth: {
                select: {
                  name: true,
                },
              },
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
        select: {
          id: true,
          collection: true,
          hadithNumber: true,
          content: true,
          createdAt: true,

          topic: {
            select: {
              id: true,
              name: true,
            },
          },

          usages: {
            select: {
              id: true,

              calendarYear: {
                select: {
                  year: true,
                },
              },

              calendarMonth: {
                select: {
                  name: true,
                },
              },
            },
          },
        },
      }),
    ]);

    const result = {
      stats: {
        totalQuranVerses,
        totalHadiths,
        totalTopics,
        totalCalendarYears,
        totalUnusedQuranVerses,
        totalUnusedHadiths,
      },

      recentQuranVerses,
      recentHadiths,
    };

    dashboardCache = result;
    dashboardCacheTime = now;

    return res.json(result);
  } catch (error) {
    console.error("Dashboard Error:", error);

    res.status(500).json({
      message: "Failed to load dashboard data",
      error: error.message,
    });
  }
});

module.exports = router;
