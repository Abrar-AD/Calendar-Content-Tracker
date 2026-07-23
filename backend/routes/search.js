const express = require("express");
const prisma = require("../lib/prisma");

const router = express.Router();

// GLOBAL SEARCH
router.get("/", async (req, res) => {
  try {
    const query = req.query.q?.trim() || "";

    if (!query) {
      return res.json({
        quranVerses: [],
        hadiths: [],
      });
    }

    // Check Qur'an reference format, example: 2:153
    const quranReference = query.match(/^(\d+)\s*:\s*(\d+)$/);

    let quranWhere;

    if (quranReference) {
      const surahNumber = Number(quranReference[1]);
      const ayahNumber = Number(quranReference[2]);

      quranWhere = {
        OR: [
          {
            AND: [
              { surahNumber },
              { ayahNumber },
            ],
          },
          {
            surahName: {
              contains: query,
              mode: "insensitive",
            },
          },
          {
            content: {
              contains: query,
              mode: "insensitive",
            },
          },
          {
            topic: {
              name: {
                contains: query,
                mode: "insensitive",
              },
            },
          },
        ],
      };
    } else {
      quranWhere = {
        OR: [
          {
            surahName: {
              contains: query,
              mode: "insensitive",
            },
          },
          {
            content: {
              contains: query,
              mode: "insensitive",
            },
          },
          {
            topic: {
              name: {
                contains: query,
                mode: "insensitive",
              },
            },
          },
        ],
      };
    }

    // Search Qur'an
    const quranVerses = await prisma.quranVerse.findMany({
      where: quranWhere,

      include: {
        topic: true,

        usages: {
          include: {
            calendarYear: true,
            calendarMonth: true,
          },
        },
      },

      orderBy: [
        {
          surahNumber: "asc",
        },
        {
          ayahNumber: "asc",
        },
      ],
    });

    // Search Hadith
    const hadiths = await prisma.hadith.findMany({
      where: {
        OR: [
          {
            collection: {
              contains: query,
              mode: "insensitive",
            },
          },
          {
            hadithNumber: {
              contains: query,
              mode: "insensitive",
            },
          },
          {
            content: {
              contains: query,
              mode: "insensitive",
            },
          },
          {
            topic: {
              name: {
                contains: query,
                mode: "insensitive",
              },
            },
          },
        ],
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

      orderBy: {
        createdAt: "desc",
      },
    });

    res.json({
      query,
      totalResults:
        quranVerses.length + hadiths.length,

      quranVerses,
      hadiths,
    });
  } catch (error) {
    console.error("Global Search Error:", error);

    res.status(500).json({
      message: "Global search failed",
      error: error.message,
    });
  }
});

module.exports = router;
