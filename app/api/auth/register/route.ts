
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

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

    // 2. Extract user information
    const { userName, email, password } = body ?? {};

    // 3. Validate the input
    if (
        typeof userName !== "string" ||
        typeof email !== "string" ||
        typeof password !== "string" ||
        !userName.trim() ||
        !email.trim() ||
        !password
    ) {
        return NextResponse.json(
            { error: "Name, email, and password are required" },
            { status: 400 }
        );
    }

    // 4. Clean the input
    const cleanName = userName.trim();
    const cleanEmail = email.trim().toLowerCase();

    try {
        // 5. Check if the email already exists
        const existingUser = await prisma.user.findUnique({
            where: {
                email: cleanEmail
            }
        });

        if (existingUser) {
            return NextResponse.json(
                { error: "Email is already in use" },
                { status: 409 }
            );
        }

        // 6. Hash the password
        const passwordHash = await bcrypt.hash(password, 12);

        // 7. Create the user in the database
        const user = await prisma.user.create({
            data: {
                name: cleanName,
                email: cleanEmail,
                passwordHash: passwordHash
            },
            select: {
                id: true,
                name: true,
                email: true,
                createdAt: true
            }
        });

        // 8. Return the response
        return NextResponse.json(
            {
                message: "User created successfully",
                user: user
            },
            { status: 201 }
        );

    } catch (error) {
        console.error("User registration error:", error);

        return NextResponse.json(
            { error: "An internal server error occurred" },
            { status: 500 }
        );
    }
}
