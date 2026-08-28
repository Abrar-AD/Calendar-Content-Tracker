const express = require("express");
const prisma = require("../lib/prisma");

const router = express.Router();

// GET all topics
router.get("/", async (req, res) => {
  try {
    const topics = await prisma.topic.findMany({
      orderBy: {
        name: "asc",
      },
      include: {
        _count: {
          select: {
            quranVerses: true,
            hadiths: true,
          },
        },
      },
    });

    res.json(topics);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to fetch topics",
      error: error.message,
    });
  }
});

// GET single topic with all content
router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({
        message: "Invalid topic ID",
      });
    }
    const topic = await prisma.topic.findUnique({
      where: {
        id,
      },
      include: {
        quranVerses: {
          orderBy: [{ surahNumber: "asc" }, { ayahNumber: "asc" }],
          include: {
            usages: {
              include: {
                calendarYear: true,
                calendarMonth: true,
              },
              orderBy: [
                {
                  calendarYear: {
                    year: "desc",
                  },
                },
                {
                  calendarMonth: {
                    monthNumber: "asc",
                  },
                },
              ],
            },
          },
        },

        hadiths: {
          orderBy: [{ collection: "asc" }, { hadithNumber: "asc" }],
          include: {
            usages: {
              include: {
                calendarYear: true,
                calendarMonth: true,
              },
              orderBy: [
                {
                  calendarYear: {
                    year: "desc",
                  },
                },
                {
                  calendarMonth: {
                    monthNumber: "asc",
                  },
                },
              ],
            },
          },
        },
      },
    });

    if (!topic) {
      return res.status(404).json({
        message: "Topic not found",
      });
    }

    res.json(topic);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to fetch topic",
      error: error.message,
    });
  }
});

// CREATE topic
router.post("/", async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Topic name is required",
      });
    }

   const existingTopic = await prisma.topic.findFirst({
  where: {
    name: name.trim(),
  },
});

    if (existingTopic) {
      return res.status(409).json({
        message: "Topic already exists",
      });
    }

    const topic = await prisma.topic.create({
      data: {
        name: name.trim(),
        description: description?.trim() || null,
      },
    });

    res.status(201).json(topic);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to create topic",
      error: error.message,
    });
  }
});

// UPDATE topic
router.put("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({
        message: "Invalid topic ID",
      });
    }
    const { name, description } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Topic name is required",
      });
    }

    const topic = await prisma.topic.update({
      where: {
        id,
      },
      data: {
        name: name.trim(),
        description: description?.trim() || null,
      },
    });

    res.json(topic);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to update topic",
      error: error.message,
    });
  }
});

// DELETE topic
router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({
        message: "Invalid topic ID",
      });
    }

    await prisma.topic.delete({
      where: {
        id,
      },
    });

    res.json({
      message: "Topic deleted successfully",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to delete topic",
      error: error.message,
    });
  }
});

module.exports = router;
