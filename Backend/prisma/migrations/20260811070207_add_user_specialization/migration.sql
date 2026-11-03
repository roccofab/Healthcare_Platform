-- AlterTable
ALTER TABLE "User" ADD COLUMN     "specialization" TEXT NOT NULL DEFAULT 'Employee Administrative';

-- CreateIndex
CREATE INDEX "User_specialization_idx" ON "User"("specialization");
