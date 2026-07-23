-- CreateTable
CREATE TABLE "CalendarMonth" (
    "id" SERIAL NOT NULL,
    "monthNumber" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "calendarYearId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CalendarMonth_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CalendarMonth_calendarYearId_monthNumber_key" ON "CalendarMonth"("calendarYearId", "monthNumber");

-- AddForeignKey
ALTER TABLE "CalendarMonth" ADD CONSTRAINT "CalendarMonth_calendarYearId_fkey" FOREIGN KEY ("calendarYearId") REFERENCES "CalendarYear"("id") ON DELETE CASCADE ON UPDATE CASCADE;
