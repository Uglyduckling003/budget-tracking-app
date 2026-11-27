import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
const supportedCurrencies = ["USD", "EUR", "GBP", "NGN"];

//structure of a budget account
interface BudgetAccount {
    id: string,
    name: string,
    amount: number,
    currency: string,
    createdAt: string,
}
//store budget accounts in array
const budgetAccounts: BudgetAccount[] = [];

export async function POST(request: Request) {
    let body;

    // 1. Parse the request body
    try {
        body = await request.json();
    } catch {
        return NextResponse.json(
            { error: "Invalid JSON body" },
            { status: 400 }
        );
    }
    //check request body
    if (body === null ||
        typeof body !== "object" ||
        Array.isArray(body)
    ) {
        return NextResponse.json(
            { error: "Request body must be a JSON object" },
            { status: 400 }
        );
    }

    //  Extract action details
    const {
        name,
        amount,
        currency,
    } = body

    // Name Validation 
    if (typeof name !== "string" ||
        name.trim() === ""
    ) {
        return NextResponse.json(
            { error: "Invalid or missing name" },
            { status: 400 }
        );
    }
    //Amount validation
    if (typeof amount !== "number" ||
        !Number.isSafeInteger(amount) ||
        amount < 0 ||
        amount > 2147483647
    ) {
        return NextResponse.json(
            { error: "Amount must be a non-negative value" },
            { status: 400 }
        );
    }
    if (typeof currency !== "string" ||
        !supportedCurrencies.includes(currency)
    ) {
        return NextResponse.json(
            { error: "Unsupported currency" },
            { status: 400 }
        );
    }

    // 7. Create budget account
    const budgetAccount: BudgetAccount = {
        id: crypto.randomUUID(),
        name: name.trim(),
        amount,
        currency,
        createdAt: new Date().toISOString(),
    };
    try {
        const newAccount = await prisma.
            budgetAccount.create({
                data: {
                    name: name.trim(),
                    currency,
                    amount
                }
            })
        return NextResponse.json({
            message: "Budget account created successfully",
            data: newAccount
        },
            { status: 201 }
        );
    } catch (error) {
        console.error("Budget account creation failed", error)
    }
    return NextResponse.json(
        {
            error: "Unable to create budget account"
        },
        { status: 500 }
    )

}




