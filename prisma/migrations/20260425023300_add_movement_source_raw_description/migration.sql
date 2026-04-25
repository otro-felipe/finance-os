/*
  Warnings:

  - Added the required column `source` to the `Movement` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "MovementSource" AS ENUM ('BANK', 'CREDIT_CARD', 'MANUAL');

-- AlterTable
ALTER TABLE "Movement" ADD COLUMN     "rawDescription" TEXT,
ADD COLUMN     "source" "MovementSource" NOT NULL;
