const express = require("express");
const prisma = require("../lib/prisma");

const router = express.Router();

// GET all Hadith
router.get("/", async (req, res) => {
  try {
    const hadiths = await prisma.hadith.findMany({
      orderBy: {
        createdAt: "desc",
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

    res.json(hadiths);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to fetch Hadith",
      error: error.message,
    });
  }
});

// GET single Hadith
router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    const hadith = await prisma.hadith.findUnique({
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

    if (!hadith) {
      return res.status(404).json({
        message: "Hadith not found",
      });
    }

    res.json(hadith);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to fetch Hadith",
      error: error.message,
    });
  }
});

// CREATE Hadith
router.post("/", async (req, res) => {
  try {
    const {
      collection,
      hadithNumber,
      content,
      topicId,
      calendarYearIds = [],
    } = req.body;

    if (
      !collection ||
      !hadithNumber ||
      !content
    ) {
      return res.status(400).json({
        message: "Required fields are missing",
      });
    }

    // Check duplicate
    const existingHadith =
      await prisma.hadith.findUnique({
        where: {
          collection_hadithNumber: {
            collection: collection.trim(),
            hadithNumber:
              String(hadithNumber).trim(),
          },
        },
      });

    if (existingHadith) {
      return res.status(409).json({
        message: "This Hadith already exists",
      });
    }

    const hadith = await prisma.hadith.create({
      data: {
        collection: collection.trim(),

        hadithNumber:
          String(hadithNumber).trim(),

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

    res.status(201).json(hadith);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to create Hadith",
      error: error.message,
    });
  }
});

// UPDATE Hadith
router.put("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    const {
      collection,
      hadithNumber,
      content,
      topicId,
      calendarYearIds = [],
    } = req.body;

    if (
      !collection ||
      !hadithNumber ||
      !content
    ) {
      return res.status(400).json({
        message: "Required fields are missing",
      });
    }

    const hadith = await prisma.$transaction(
      async (tx) => {
        // Delete previous usage history
        await tx.hadithUsage.deleteMany({
          where: {
            hadithId: id,
          },
        });

        // Update Hadith
        return tx.hadith.update({
          where: {
            id,
          },

          data: {
            collection: collection.trim(),

            hadithNumber:
              String(hadithNumber).trim(),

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

    res.json(hadith);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to update Hadith",
      error: error.message,
    });
  }
});

// DELETE Hadith
router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    await prisma.hadith.delete({
      where: {
        id,
      },
    });

    res.json({
      message: "Hadith deleted successfully",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to delete Hadith",
      error: error.message,
    });
  }
});

module.exports = router;
