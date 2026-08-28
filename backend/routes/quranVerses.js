const express = require("express");
const prisma = require("../lib/prisma");

const router = express.Router();

// GET all Qur'an verses
router.get("/", async (req, res) => {
  try {
    const verses = await prisma.quranVerse.findMany({
      orderBy: [{ surahNumber: "asc" }, { ayahNumber: "asc" }],

      include: {
        topic: true,

        usages: {
          include: {
            calendarYear: true,
            calendarMonth: true,
          },
        },
      },
    });

    res.json(verses);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to fetch Qur'an verses",
      error: error.message,
    });
  }
});

// GET single Qur'an verse
router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({
        message: "Invalid Qur'an verse ID",
      });
    }

    const verse = await prisma.quranVerse.findUnique({
      where: {
        id,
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
    });

    if (!verse) {
      return res.status(404).json({
        message: "Qur'an verse not found",
      });
    }

    res.json(verse);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to fetch Qur'an verse",
      error: error.message,
    });
  }
});

// CREATE Qur'an verse
router.post("/", async (req, res) => {
  try {
    const {
      surahName,
      surahNumber,
      ayahNumber,
      content,
      topicId,
      calendarUsages = [],
    } = req.body;

    if (
      !String(surahName || "").trim() ||
      !surahNumber ||
      !ayahNumber ||
      !String(content || "").trim()
    ) {
      return res.status(400).json({
        message: "Required fields are missing",
      });
    }

    const cleanSurahNumber = Number(surahNumber);
    const cleanAyahNumber = Number(ayahNumber);

    if (
      !Number.isInteger(cleanSurahNumber) ||
      !Number.isInteger(cleanAyahNumber)
    ) {
      return res.status(400).json({
        message: "Invalid Surah or Ayah number",
      });
    }

    // Check if verse already exists
    const existingVerse = await prisma.quranVerse.findUnique({
      where: {
        surahNumber_ayahNumber: {
          surahNumber: cleanSurahNumber,
          ayahNumber: cleanAyahNumber,
        },
      },
    });

    if (existingVerse) {
      return res.status(409).json({
        message: "This Qur'an verse already exists",
      });
    }

    // Create verse
    const verse = await prisma.quranVerse.create({
      data: {
        surahName: surahName.trim(),
        surahNumber: cleanSurahNumber,
        ayahNumber: cleanAyahNumber,
        content: content.trim(),

        topicId: topicId ? Number(topicId) : null,

        usages: {
          create: calendarUsages.map((usage) => ({
            calendarYearId: Number(usage.calendarYearId),

            calendarMonthId: usage.calendarMonthId
              ? Number(usage.calendarMonthId)
              : null,
          })),
        },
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
    });

    res.status(201).json(verse);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to create Qur'an verse",
      error: error.message,
    });
  }
});

// UPDATE Qur'an verse
router.put("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({
        message: "Invalid Qur'an verse ID",
      });
    }
    const {
      surahName,
      surahNumber,
      ayahNumber,
      content,
      topicId,
      calendarUsages = [],
    } = req.body;

    if (
      !String(surahName || "").trim() ||
      !surahNumber ||
      !ayahNumber ||
      !String(content || "").trim()
    ) {
      return res.status(400).json({
        message: "Required fields are missing",
      });
    }

    const cleanSurahNumber = Number(surahNumber);
    const cleanAyahNumber = Number(ayahNumber);

    if (
      !Number.isInteger(cleanSurahNumber) ||
      !Number.isInteger(cleanAyahNumber)
    ) {
      return res.status(400).json({
        message: "Invalid Surah or Ayah number",
      });
    }

    const existingVerse = await prisma.quranVerse.findFirst({
      where: {
        surahNumber: cleanSurahNumber,
        ayahNumber: cleanAyahNumber,
        NOT: {
          id,
        },
      },
    });

    if (existingVerse) {
      return res.status(409).json({
        message: "This Qur'an verse already exists",
      });
    }

    const verse = await prisma.$transaction(async (tx) => {
      // Remove old usage records
      await tx.quranUsage.deleteMany({
        where: {
          quranVerseId: id,
        },
      });

      // Update verse and create new Year + Month usages
      return tx.quranVerse.update({
        where: {
          id,
        },

        data: {
          surahName: surahName.trim(),
          surahNumber: cleanSurahNumber,
          ayahNumber: cleanAyahNumber,
          content: content.trim(),

          topicId: topicId ? Number(topicId) : null,

          usages: {
            create: calendarUsages.map((usage) => ({
              calendarYearId: Number(usage.calendarYearId),

              calendarMonthId: usage.calendarMonthId
                ? Number(usage.calendarMonthId)
                : null,
            })),
          },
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
      });
    });

    res.json(verse);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to update Qur'an verse",
      error: error.message,
    });
  }
});

// DELETE Qur'an verse
router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({
        message: "Invalid Qur'an verse ID",
      });
    }

    await prisma.quranVerse.delete({
      where: {
        id,
      },
    });

    res.json({
      message: "Qur'an verse deleted successfully",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to delete Qur'an verse",
      error: error.message,
    });
  }
});

module.exports = router;
