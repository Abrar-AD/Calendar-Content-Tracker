/*
  Warnings:

  - A unique constraint covering the columns `[hadithId,calendarYearId,calendarMonthId]` on the table `HadithUsage` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[quranVerseId,calendarYearId,calendarMonthId]` on the table `QuranUsage` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "HadithUsage_hadithId_calendarYearId_key";

-- DropIndex
DROP INDEX "QuranUsage_quranVerseId_calendarYearId_key";

-- CreateIndex
CREATE UNIQUE INDEX "HadithUsage_hadithId_calendarYearId_calendarMonthId_key" ON "HadithUsage"("hadithId", "calendarYearId", "calendarMonthId");

-- CreateIndex
CREATE UNIQUE INDEX "QuranUsage_quranVerseId_calendarYearId_calendarMonthId_key" ON "QuranUsage"("quranVerseId", "calendarYearId", "calendarMonthId");
