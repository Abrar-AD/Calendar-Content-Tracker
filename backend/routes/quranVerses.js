const express = require("express");
const prisma = require("../lib/prisma");

const router = express.Router();

// GET all Qur'an verses
router.get("/", async (req, res) => {
  try {
    const verses = await prisma.quranVerse.findMany({
      orderBy: [
        { surahNumber: "asc" },
        { ayahNumber: "asc" },
      ],
      include: {
        topic: true,
        usages: {
          include: {
            calendarYear: true,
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

    const verse = await prisma.quranVerse.findUnique({
      where: { id },
      include: {
        topic: true,
        usages: {
          include: {
            calendarYear: true,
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
      calendarYearIds = [],
    } = req.body;

    if (
      !surahName ||
      !surahNumber ||
      !ayahNumber ||
      !content
    ) {
      return res.status(400).json({
        message: "Required fields are missing",
      });
    }

    const existingVerse =
      await prisma.quranVerse.findUnique({
        where: {
          surahNumber_ayahNumber: {
            surahNumber: Number(surahNumber),
            ayahNumber: Number(ayahNumber),
          },
        },
      });

    if (existingVerse) {
      return res.status(409).json({
        message:
          "This Qur'an verse already exists",
      });
    }

    const verse = await prisma.quranVerse.create({
      data: {
        surahName: surahName.trim(),
        surahNumber: Number(surahNumber),
        ayahNumber: Number(ayahNumber),
        content: content.trim(),

        topicId: topicId
          ? Number(topicId)
          : null,

        usages: {
          create: calendarYearIds.map(
            (calendarYearId) => ({
              calendarYearId:
                Number(calendarYearId),
            })
          ),
        },
      },

      include: {
        topic: true,

        usages: {
          include: {
            calendarYear: true,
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

    const {
      surahName,
      surahNumber,
      ayahNumber,
      content,
      topicId,
      calendarYearIds = [],
    } = req.body;

    const verse = await prisma.$transaction(
      async (tx) => {
        // Remove old usage records
        await tx.quranUsage.deleteMany({
          where: {
            quranVerseId: id,
          },
        });

        // Update verse and create new usage
        return tx.quranVerse.update({
          where: {
            id,
          },

          data: {
            surahName: surahName.trim(),
            surahNumber: Number(surahNumber),
            ayahNumber: Number(ayahNumber),
            content: content.trim(),

            topicId: topicId
              ? Number(topicId)
              : null,

            usages: {
              create: calendarYearIds.map(
                (calendarYearId) => ({
                  calendarYearId:
                    Number(calendarYearId),
                })
              ),
            },
          },

          include: {
            topic: true,

            usages: {
              include: {
                calendarYear: true,
              },
            },
          },
        });
      }
    );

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

    await prisma.quranVerse.delete({
      where: {
        id,
      },
    });

    res.json({
      message:
        "Qur'an verse deleted successfully",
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

