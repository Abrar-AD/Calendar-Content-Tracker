-- CreateTable
CREATE TABLE "CalendarYear" (
    "id" SERIAL NOT NULL,
    "year" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CalendarYear_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Topic" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Topic_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QuranVerse" (
    "id" SERIAL NOT NULL,
    "surahName" TEXT NOT NULL,
    "surahNumber" INTEGER NOT NULL,
    "ayahNumber" INTEGER NOT NULL,
    "content" TEXT NOT NULL,
    "topicId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "QuranVerse_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Hadith" (
    "id" SERIAL NOT NULL,
    "collection" TEXT NOT NULL,
    "hadithNumber" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "topicId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Hadith_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QuranUsage" (
    "id" SERIAL NOT NULL,
    "quranVerseId" INTEGER NOT NULL,
    "calendarYearId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "QuranUsage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HadithUsage" (
    "id" SERIAL NOT NULL,
    "hadithId" INTEGER NOT NULL,
    "calendarYearId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HadithUsage_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CalendarYear_year_key" ON "CalendarYear"("year");

-- CreateIndex
CREATE UNIQUE INDEX "Topic_name_key" ON "Topic"("name");

-- CreateIndex
CREATE UNIQUE INDEX "QuranVerse_surahNumber_ayahNumber_key" ON "QuranVerse"("surahNumber", "ayahNumber");

-- CreateIndex
CREATE UNIQUE INDEX "Hadith_collection_hadithNumber_key" ON "Hadith"("collection", "hadithNumber");

-- CreateIndex
CREATE UNIQUE INDEX "QuranUsage_quranVerseId_calendarYearId_key" ON "QuranUsage"("quranVerseId", "calendarYearId");

-- CreateIndex
CREATE UNIQUE INDEX "HadithUsage_hadithId_calendarYearId_key" ON "HadithUsage"("hadithId", "calendarYearId");

-- AddForeignKey
ALTER TABLE "QuranVerse" ADD CONSTRAINT "QuranVerse_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "Topic"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Hadith" ADD CONSTRAINT "Hadith_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "Topic"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuranUsage" ADD CONSTRAINT "QuranUsage_quranVerseId_fkey" FOREIGN KEY ("quranVerseId") REFERENCES "QuranVerse"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuranUsage" ADD CONSTRAINT "QuranUsage_calendarYearId_fkey" FOREIGN KEY ("calendarYearId") REFERENCES "CalendarYear"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HadithUsage" ADD CONSTRAINT "HadithUsage_hadithId_fkey" FOREIGN KEY ("hadithId") REFERENCES "Hadith"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HadithUsage" ADD CONSTRAINT "HadithUsage_calendarYearId_fkey" FOREIGN KEY ("calendarYearId") REFERENCES "CalendarYear"("id") ON DELETE CASCADE ON UPDATE CASCADE;
