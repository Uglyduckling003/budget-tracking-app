BEGIN;

-- CreateEnum
CREATE TYPE "TransactionType" AS ENUM ('INCOME', 'EXPENSE');

-- AlterTable
ALTER TABLE "BudgetAccount"
ADD COLUMN "currentBalanceMinor" INTEGER NOT NULL DEFAULT 0;

-- Initialize existing account balances
UPDATE "BudgetAccount"
SET "currentBalanceMinor" = "amount";

-- CreateTable
CREATE TABLE "Transaction" (
    "id" UUID NOT NULL,
    "BudgetAccountId" UUID NOT NULL,
    "type" "TransactionType" NOT NULL,
    "accountMinor" INTEGER NOT NULL,
    "description" TEXT NOT NULL,
    "balanceAfterMinor" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Transaction_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Transaction_BudgetAccountId_idx"
ON "Transaction"("BudgetAccountId");

-- AddForeignKey
ALTER TABLE "Transaction"
ADD CONSTRAINT "Transaction_BudgetAccountId_fkey"
FOREIGN KEY ("BudgetAccountId")
REFERENCES "BudgetAccount"("id")
ON DELETE RESTRICT
ON UPDATE CASCADE;

COMMIT;