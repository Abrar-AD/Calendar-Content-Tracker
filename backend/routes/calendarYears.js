const express = require("express");
const prisma = require("../lib/prisma");

const router = express.Router();

// GET all calendar years
router.get("/", async (req, res) => {
  try {
    const years = await prisma.calendarYear.findMany({
      orderBy: {
        year: "desc",
      },
      include: {
        _count: {
          select: {
            quranUsages: true,
            hadithUsages: true,
          },
        },
      },
    });

    res.json(years);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to fetch calendar years",
      error: error.message,
    });
  }
});

// GET single calendar year
router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    const year = await prisma.calendarYear.findUnique({
      where: {
        id,
      },

      include: {
        quranUsages: {
          include: {
            quranVerse: {
              include: {
                topic: true,
              },
            },
          },
        },

        hadithUsages: {
          include: {
            hadith: {
              include: {
                topic: true,
              },
            },
          },
        },
      },
    });

    if (!year) {
      return res.status(404).json({
        message: "Calendar year not found",
      });
    }

    res.json(year);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to fetch calendar year",
      error: error.message,
    });
  }
});

// CREATE calendar year
router.post("/", async (req, res) => {
  try {
    const year = Number(req.body.year);

    if (!year) {
      return res.status(400).json({
        message: "Year is required",
      });
    }

    const existingYear =
      await prisma.calendarYear.findUnique({
        where: {
          year,
        },
      });

    if (existingYear) {
      return res.status(409).json({
        message: "Calendar year already exists",
      });
    }

    const newYear = await prisma.calendarYear.create({
      data: {
        year,
      },
    });

    res.status(201).json(newYear);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to create calendar year",
      error: error.message,
    });
  }
});

// DELETE calendar year
router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    await prisma.calendarYear.delete({
      where: {
        id,
      },
    });

    res.json({
      message: "Calendar year deleted successfully",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to delete calendar year",
      error: error.message,
    });
  }
});

module.exports = router;
