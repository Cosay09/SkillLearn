-- AlterTable
ALTER TABLE "users" ADD COLUMN     "avatar_url" TEXT,
ADD COLUMN     "cover" TEXT NOT NULL DEFAULT 'jade',
ADD COLUMN     "headline" TEXT;
