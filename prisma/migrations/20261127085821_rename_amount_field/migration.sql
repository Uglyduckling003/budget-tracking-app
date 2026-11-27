/*
  Warnings:

  - You are about to drop the column `Amount` on the `BudgetAccount` table. All the data in the column will be lost.
  - Added the required column `amount` to the `BudgetAccount` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "BudgetAccount" DROP COLUMN "Amount",
ADD COLUMN     "amount" INTEGER NOT NULL;
