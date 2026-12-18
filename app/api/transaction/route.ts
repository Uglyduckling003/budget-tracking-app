import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {

    let body;

    try {
        body = await request.json();
    } catch {
        return NextResponse.json(
            { error: "Invalid JSON body" },
            { status: 400 }
        );
    }

    const {
        budgetAccountId,
        type,
        amountMinor,
        description
    } = body ?? {};

    if (!Number.isSafeInteger(amountMinor) || amountMinor <= 0) {
        return NextResponse.json(
            { error: "Invalid amount" },
            { status: 400 }
        );
    }

    const account = await prisma.budgetAccount.findUnique({
        where: {
            id: budgetAccountId
        }
    });

    if (!account) {
        return NextResponse.json(
            { error: "Budget account not found" },
            { status: 404 }
        );
    }

    // Calculate the new balance
    let newBalance;

    if (type === "INCOME") {

        newBalance = account.currentBalanceMinor + amountMinor;

    } else if (type === "EXPENSE") {

        newBalance = account.currentBalanceMinor - amountMinor;

    } else {

        return NextResponse.json(
            { error: "Invalid transaction type" },
            { status: 400 }
        );

    }
    //Todo check
    const updatedAccount = await prisma.budgetAccount.update({
        where: {
            id: budgetAccountId
        },
        data: {
            currentBalanceMinor: newBalance
        }
    });

    // Return the result of our calculation
    return NextResponse.json({
        previousBalance: account.currentBalanceMinor,
        type,
        amountMinor,
        description,
        data: updatedAccount
    });
}