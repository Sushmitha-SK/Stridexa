-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "ActivityType" ADD VALUE 'TASK_REVIEW_REQUESTED';
ALTER TYPE "ActivityType" ADD VALUE 'PROJECT_ARCHIVED';

-- AlterTable
ALTER TABLE "Task" ADD COLUMN     "reviewerId" TEXT;

-- CreateIndex
CREATE INDEX "Task_reviewerId_idx" ON "Task"("reviewerId");
