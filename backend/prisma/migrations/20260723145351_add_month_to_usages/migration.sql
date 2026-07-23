-- AlterTable
ALTER TABLE "HadithUsage" ADD COLUMN     "calendarMonthId" INTEGER;

-- AlterTable
ALTER TABLE "QuranUsage" ADD COLUMN     "calendarMonthId" INTEGER;

-- AddForeignKey
ALTER TABLE "QuranUsage" ADD CONSTRAINT "QuranUsage_calendarMonthId_fkey" FOREIGN KEY ("calendarMonthId") REFERENCES "CalendarMonth"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HadithUsage" ADD CONSTRAINT "HadithUsage_calendarMonthId_fkey" FOREIGN KEY ("calendarMonthId") REFERENCES "CalendarMonth"("id") ON DELETE SET NULL ON UPDATE CASCADE;
