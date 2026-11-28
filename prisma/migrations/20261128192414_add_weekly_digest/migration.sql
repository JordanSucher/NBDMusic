-- AlterTable
ALTER TABLE "User" ADD COLUMN     "lastDigestSentAt" TIMESTAMP(3),
ADD COLUMN     "weeklyDigest" BOOLEAN NOT NULL DEFAULT true;
