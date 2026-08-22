const express = require("express");
const prisma = require("../lib/prisma");

const router = express.Router();

// ==========================================
// HELPER: Find or create Topic
// ==========================================
const getOrCreateTopic = async (tx, topicName) => {
  if (!topicName || !String(topicName).trim()) {
    return null;
  }

  const name = String(topicName).trim();

  const existingTopic = await tx.topic.findFirst({
    where: {
      name: {
        equals: name,
        mode: "insensitive",
      },
    },
  });

  if (existingTopic) {
    return existingTopic.id;
  }

  const newTopic = await tx.topic.create({
    data: {
      name,
    },
  });

  return newTopic.id;
};

// ==========================================
// HELPER: Find Calendar Year + Month
// ==========================================
const getCalendarUsage = async (
  tx,
  yearValue,
  monthValue
) => {
  // No year means no calendar usage
  if (
    yearValue === null ||
    yearValue === undefined ||
    String(yearValue).trim() === ""
  ) {
    return null;
  }

  const yearNumber = Number(yearValue);

  if (!Number.isInteger(yearNumber)) {
    throw new Error(
      `Invalid calendar year: ${yearValue}`
    );
  }

  const calendarYear =
    await tx.calendarYear.findUnique({
      where: {
        year: yearNumber,
      },

      include: {
        months: true,
      },
    });

  if (!calendarYear) {
    throw new Error(
      `Calendar year not found: ${yearNumber}`
    );
  }

  // Year exists but no month supplied
  if (
    !monthValue ||
    !String(monthValue).trim()
  ) {
    return {
      calendarYearId: calendarYear.id,
      calendarMonthId: null,
    };
  }

 const rawMonthName = String(monthValue)
  .trim()
  .toLowerCase();

const monthAliases = {
  jan: "january",
  january: "january",

  feb: "february",
  february: "february",

  mar: "march",
  march: "march",

  apr: "april",
  april: "april",

  may: "may",

  jun: "june",
  june: "june",

  jul: "july",
  july: "july",

  aug: "august",
  august: "august",

  sep: "september",
  sept: "september",
  september: "september",

  oct: "october",
  october: "october",

  nov: "november",
  november: "november",

  dec: "december",
  december: "december",
};

const monthName =
  monthAliases[rawMonthName] || rawMonthName;

const calendarMonth =
  calendarYear.months.find(
    (month) =>
      month.name.toLowerCase() === monthName
  );

  if (!calendarMonth) {
    throw new Error(
      `Calendar month not found: ${monthValue} ${yearNumber}`
    );
  }

  return {
    calendarYearId: calendarYear.id,
    calendarMonthId: calendarMonth.id,
  };
};

// ==========================================
// HELPER: Check same calendar usage
// ==========================================
const sameUsageExists = (
  usages,
  calendarUsage
) => {
  if (!calendarUsage) {
    return false;
  }

  return usages.some(
    (usage) =>
      usage.calendarYearId ===
        calendarUsage.calendarYearId &&
      usage.calendarMonthId ===
        calendarUsage.calendarMonthId
  );
};

// ==========================================
// GET ALL DATA FOR EXPORT
// ==========================================
router.get("/export", async (req, res) => {
  try {
    const [quranVerses, hadiths] =
      await Promise.all([
        prisma.quranVerse.findMany({
          orderBy: [
            {
              surahNumber: "asc",
            },
            {
              ayahNumber: "asc",
            },
          ],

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

        prisma.hadith.findMany({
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
      quranVerses,
      hadiths,
    });
  } catch (error) {
    console.error("Export Error:", error);

    res.status(500).json({
      message: "Failed to export data",
      error: error.message,
    });
  }
});

// ==========================================
// IMPORT QUR'AN VERSES
// ==========================================
router.post("/import/quran", async (req, res) => {
  try {
    const { rows } = req.body;

    if (!Array.isArray(rows) || rows.length === 0) {
      return res.status(400).json({
        message: "No Qur'an data provided",
      });
    }

    const results = {
      created: 0,
      usageAdded: 0,
      skipped: 0,
      failed: 0,
      errors: [],
    };

    for (
      let index = 0;
      index < rows.length;
      index++
    ) {
      const row = rows[index];

      try {
        const {
          surahName,
          surahNumber,
          ayahNumber,
          content,
          topic,
          year,
          month,
        } = row;

        if (
          !surahName ||
          !surahNumber ||
          !ayahNumber ||
          !content
        ) {
          throw new Error(
            "Required Qur'an fields are missing"
          );
        }

        const cleanSurahNumber =
          Number(surahNumber);

        const cleanAyahNumber =
          Number(ayahNumber);

        if (
          !Number.isInteger(cleanSurahNumber) ||
          !Number.isInteger(cleanAyahNumber)
        ) {
          throw new Error(
            "Invalid Surah or Ayah number"
          );
        }

        const result =
          await prisma.$transaction(
            async (tx) => {
              const calendarUsage =
                await getCalendarUsage(
                  tx,
                  year,
                  month
                );

              const existingVerse =
                await tx.quranVerse.findUnique({
                  where: {
                    surahNumber_ayahNumber: {
                      surahNumber:
                        cleanSurahNumber,

                      ayahNumber:
                        cleanAyahNumber,
                    },
                  },

                  include: {
                    usages: true,
                  },
                });

              // ==================================
              // Existing Verse
              // ==================================
              if (existingVerse) {
                // No calendar usage supplied
                if (!calendarUsage) {
                  return "skipped";
                }

                // Same Month + Year already exists
                if (
                  sameUsageExists(
                    existingVerse.usages,
                    calendarUsage
                  )
                ) {
                  return "skipped";
                }

                // Attach new Month + Year only
                await tx.quranUsage.create({
                  data: {
                    quranVerseId:
                      existingVerse.id,

                    calendarYearId:
                      calendarUsage
                        .calendarYearId,

                    calendarMonthId:
                      calendarUsage
                        .calendarMonthId,
                  },
                });

                return "usageAdded";
              }

              // ==================================
              // New Verse
              // ==================================
              const topicId =
                await getOrCreateTopic(
                  tx,
                  topic
                );

              await tx.quranVerse.create({
                data: {
                  surahName:
                    String(
                      surahName
                    ).trim(),

                  surahNumber:
                    cleanSurahNumber,

                  ayahNumber:
                    cleanAyahNumber,

                  content:
                    String(content).trim(),

                  topicId,

                  usages: calendarUsage
                    ? {
                        create: [
                          calendarUsage,
                        ],
                      }
                    : undefined,
                },
              });

              return "created";
            }
          );

        if (result === "created") {
          results.created++;
        } else if (
          result === "usageAdded"
        ) {
          results.usageAdded++;
        } else {
          results.skipped++;
        }
      } catch (error) {
        results.failed++;

        results.errors.push({
          row: index + 1,
          message: error.message,
        });
      }
    }

    res.json({
      message: "Qur'an import completed",
      ...results,
    });
  } catch (error) {
    console.error(
      "Qur'an Import Error:",
      error
    );

    res.status(500).json({
      message:
        "Failed to import Qur'an data",
      error: error.message,
    });
  }
});

// ==========================================
// IMPORT HADITH
// ==========================================
router.post(
  "/import/hadith",
  async (req, res) => {
    try {
      const { rows } = req.body;

      if (
        !Array.isArray(rows) ||
        rows.length === 0
      ) {
        return res.status(400).json({
          message: "No Hadith data provided",
        });
      }

      const results = {
        created: 0,
        usageAdded: 0,
        skipped: 0,
        failed: 0,
        errors: [],
      };

      for (
        let index = 0;
        index < rows.length;
        index++
      ) {
        const row = rows[index];

        try {
          const {
            collection,
            hadithNumber,
            content,
            topic,
            year,
            month,
          } = row;

          if (
            !collection ||
            !hadithNumber ||
            !content
          ) {
            throw new Error(
              "Required Hadith fields are missing"
            );
          }

          const cleanCollection =
            String(collection).trim();

          const cleanHadithNumber =
            String(hadithNumber).trim();

          const result =
            await prisma.$transaction(
              async (tx) => {
                const calendarUsage =
                  await getCalendarUsage(
                    tx,
                    year,
                    month
                  );

                const existingHadith =
                  await tx.hadith.findUnique({
                    where: {
                      collection_hadithNumber:
                        {
                          collection:
                            cleanCollection,

                          hadithNumber:
                            cleanHadithNumber,
                        },
                    },

                    include: {
                      usages: true,
                    },
                  });

                // ================================
                // Existing Hadith
                // ================================
                if (existingHadith) {
                  if (!calendarUsage) {
                    return "skipped";
                  }

                  if (
                    sameUsageExists(
                      existingHadith.usages,
                      calendarUsage
                    )
                  ) {
                    return "skipped";
                  }

                  await tx.hadithUsage.create({
                    data: {
                      hadithId:
                        existingHadith.id,

                      calendarYearId:
                        calendarUsage
                          .calendarYearId,

                      calendarMonthId:
                        calendarUsage
                          .calendarMonthId,
                    },
                  });

                  return "usageAdded";
                }

                // ================================
                // New Hadith
                // ================================
                const topicId =
                  await getOrCreateTopic(
                    tx,
                    topic
                  );

                await tx.hadith.create({
                  data: {
                    collection:
                      cleanCollection,

                    hadithNumber:
                      cleanHadithNumber,

                    content:
                      String(
                        content
                      ).trim(),

                    topicId,

                    usages: calendarUsage
                      ? {
                          create: [
                            calendarUsage,
                          ],
                        }
                      : undefined,
                  },
                });

                return "created";
              }
            );

          if (result === "created") {
            results.created++;
          } else if (
            result === "usageAdded"
          ) {
            results.usageAdded++;
          } else {
            results.skipped++;
          }
        } catch (error) {
          results.failed++;

          results.errors.push({
            row: index + 1,
            message: error.message,
          });
        }
      }

      res.json({
        message: "Hadith import completed",
        ...results,
      });
    } catch (error) {
      console.error(
        "Hadith Import Error:",
        error
      );

      res.status(500).json({
        message:
          "Failed to import Hadith data",
        error: error.message,
      });
    }
  }
);

module.exports = router;
