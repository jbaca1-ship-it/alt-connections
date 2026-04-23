-- CreateEnum
CREATE TYPE "Difficulty" AS ENUM ('easy', 'medium', 'hard', 'tricky');

-- CreateEnum
CREATE TYPE "BoardStatus" AS ENUM ('draft', 'submission', 'approved', 'scheduled', 'published', 'rejected', 'retired');

-- CreateEnum
CREATE TYPE "HiddenColor" AS ENUM ('yellow', 'green', 'blue', 'purple');

-- CreateTable
CREATE TABLE "UserScore" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "playerName" TEXT NOT NULL,
    "scoreTotal" INTEGER NOT NULL,
    "round1Score" INTEGER NOT NULL,
    "round2Score" INTEGER NOT NULL,
    "round3Score" INTEGER NOT NULL,
    "round4Score" INTEGER NOT NULL,
    "totalTimeRemaining" INTEGER NOT NULL,
    "completionTs" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "playDate" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UserScore_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SpeedBoard" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "title" TEXT,
    "sourceWords" JSONB NOT NULL,
    "difficulty" "Difficulty" NOT NULL,
    "status" "BoardStatus" NOT NULL DEFAULT 'draft',
    "authorName" TEXT NOT NULL,
    "notes" TEXT,

    CONSTRAINT "SpeedBoard_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SpeedGroup" (
    "id" TEXT NOT NULL,
    "boardId" TEXT NOT NULL,
    "groupIndex" INTEGER NOT NULL,
    "label" TEXT NOT NULL,
    "words" JSONB NOT NULL,
    "hiddenColor" "HiddenColor" NOT NULL,

    CONSTRAINT "SpeedGroup_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DailySet" (
    "id" TEXT NOT NULL,
    "playDate" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DailySet_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DailySetBoard" (
    "id" TEXT NOT NULL,
    "dailySetId" TEXT NOT NULL,
    "boardId" TEXT NOT NULL,
    "roundIndex" INTEGER NOT NULL,

    CONSTRAINT "DailySetBoard_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SpeedSubmission" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "displayName" TEXT NOT NULL,
    "email" TEXT,
    "sourceWords" JSONB NOT NULL,
    "groups" JSONB NOT NULL,
    "labels" JSONB NOT NULL,
    "notes" TEXT,
    "authorName" TEXT NOT NULL,
    "originalWorkAck" BOOLEAN NOT NULL,
    "status" "BoardStatus" NOT NULL DEFAULT 'submission',

    CONSTRAINT "SpeedSubmission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorkshopPetition" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "displayName" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "sourceWords" JSONB NOT NULL,
    "contactEmail" TEXT,

    CONSTRAINT "WorkshopPetition_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SpeedGroup_boardId_groupIndex_key" ON "SpeedGroup"("boardId", "groupIndex");

-- CreateIndex
CREATE UNIQUE INDEX "DailySet_playDate_key" ON "DailySet"("playDate");

-- CreateIndex
CREATE UNIQUE INDEX "DailySetBoard_dailySetId_roundIndex_key" ON "DailySetBoard"("dailySetId", "roundIndex");

-- CreateIndex
CREATE UNIQUE INDEX "DailySetBoard_boardId_key" ON "DailySetBoard"("boardId");

-- AddForeignKey
ALTER TABLE "SpeedGroup" ADD CONSTRAINT "SpeedGroup_boardId_fkey" FOREIGN KEY ("boardId") REFERENCES "SpeedBoard"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DailySetBoard" ADD CONSTRAINT "DailySetBoard_dailySetId_fkey" FOREIGN KEY ("dailySetId") REFERENCES "DailySet"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DailySetBoard" ADD CONSTRAINT "DailySetBoard_boardId_fkey" FOREIGN KEY ("boardId") REFERENCES "SpeedBoard"("id") ON DELETE CASCADE ON UPDATE CASCADE;
