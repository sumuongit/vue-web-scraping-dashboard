-- CreateEnum
CREATE TYPE "ScrapingStatus" AS ENUM ('QUEUED', 'PROCESSING', 'COMPLETED', 'FAILED');

-- CreateTable
CREATE TABLE "User" (
    "id" SERIAL NOT NULL,
    "emailAddress" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "roles" TEXT[] DEFAULT ARRAY['SYS_ADMIN']::TEXT[],
    "status" TEXT NOT NULL DEFAULT 'Active',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Website" (
    "id" SERIAL NOT NULL,
    "siteName" TEXT NOT NULL,
    "siteUrl" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Website_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Keyword" (
    "id" SERIAL NOT NULL,
    "keywordName" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Keyword_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "periodic_timers" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "timerVal" INTEGER NOT NULL DEFAULT 60,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "periodic_timers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ScrapingExecution" (
    "id" SERIAL NOT NULL,
    "websiteId" INTEGER NOT NULL,
    "keywordId" INTEGER NOT NULL,
    "initiatedBy" INTEGER,
    "status" "ScrapingStatus" NOT NULL DEFAULT 'QUEUED',
    "startedAt" TIMESTAMP(3),
    "finishedAt" TIMESTAMP(3),
    "errorMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ScrapingExecution_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ScrapingResult" (
    "id" SERIAL NOT NULL,
    "executionId" INTEGER NOT NULL,
    "keyword" TEXT NOT NULL,
    "headerurl" TEXT NOT NULL,
    "headercontent" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ScrapingResult_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_emailAddress_key" ON "User"("emailAddress");

-- CreateIndex
CREATE INDEX "Website_siteName_idx" ON "Website"("siteName");

-- CreateIndex
CREATE UNIQUE INDEX "Keyword_keywordName_key" ON "Keyword"("keywordName");

-- CreateIndex
CREATE INDEX "ScrapingExecution_status_createdAt_idx" ON "ScrapingExecution"("status", "createdAt");

-- CreateIndex
CREATE INDEX "ScrapingExecution_websiteId_keywordId_idx" ON "ScrapingExecution"("websiteId", "keywordId");

-- CreateIndex
CREATE INDEX "ScrapingResult_createdAt_idx" ON "ScrapingResult"("createdAt");

-- CreateIndex
CREATE INDEX "ScrapingResult_keyword_createdAt_idx" ON "ScrapingResult"("keyword", "createdAt");

-- AddForeignKey
ALTER TABLE "ScrapingExecution" ADD CONSTRAINT "ScrapingExecution_websiteId_fkey" FOREIGN KEY ("websiteId") REFERENCES "Website"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScrapingExecution" ADD CONSTRAINT "ScrapingExecution_keywordId_fkey" FOREIGN KEY ("keywordId") REFERENCES "Keyword"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScrapingExecution" ADD CONSTRAINT "ScrapingExecution_initiatedBy_fkey" FOREIGN KEY ("initiatedBy") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScrapingResult" ADD CONSTRAINT "ScrapingResult_executionId_fkey" FOREIGN KEY ("executionId") REFERENCES "ScrapingExecution"("id") ON DELETE CASCADE ON UPDATE CASCADE;
