/*
  Warnings:

  - Changed the type of `status` on the `uploads` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
CREATE TYPE "upload_status" AS ENUM ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED');

-- AlterTable
ALTER TABLE "uploads" DROP COLUMN "status",
ADD COLUMN     "status" "upload_status" NOT NULL;

-- CreateIndex
CREATE INDEX "uploads_status_idx" ON "uploads"("status");
