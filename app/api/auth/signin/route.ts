import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import {
    createSessionToken,
    COOKIE_NAME,
    SESSION_DURATION,
} from "@/src/auth";

export async function POST(request: Request) {

    let body;
    //parse the request body as JSON and handle any errors
    try {
        body = await request.json();
    } catch {
        return NextResponse.json(
            { error: "Invalid JSON body" },
            { status: 400 }
        )
    }
    //Etract login details
    const { email, password } = body ?? {};
    //validate input
    if (
        typeof email !== "string" ||
        typeof password !== "string" ||
        !email.trim() ||
        !password
    ) {
        return NextResponse.json(
            { error: "Email and password are required" },
            { status: 400 }
        );
    }

    const cleanEmail = email.trim().toLowerCase();

    try {
        //find user
        const user = await prisma.user.findUnique({
            where: {
                email: cleanEmail
            }
        })


        if (!user || !user.passwordHash) {
            return NextResponse.json(
                { error: 'Invalid email or password.' },
                { status: 401 }
            );
        }
        //verify password
        const isPasswordValid = await bcrypt.compare(
            password,
            user.passwordHash
        )
        if (!isPasswordValid) {
            return NextResponse.json(
                { error: "Invalid email or password" },
                { status: 401 }
            );
        }
        // 1. Generate JWT
        const token = await createSessionToken({
            id: user.id,
            email: user.email,
        });

        // 2. Create the successful login response
        const response = NextResponse.json(
            {
                message: "Login successful",
                user: {
                    id: user.id,
                    userName: user.name,
                    email: user.email,
                },
            },
            { status: 200 }
        );

        // 3. Store JWT in an HttpOnly cookie
        response.cookies.set(COOKIE_NAME, token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
            maxAge: SESSION_DURATION,
        });

        // 4. Return the response
        return response;

    } catch (error) {
        console.error("Login failed:", error);

        return NextResponse.json(
            { error: "Something went wrong" },
            { status: 500 }
        );
    }
}