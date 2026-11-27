import { NextResponse } from "next/server";

export async function POST(request: Request) {
    let body

    try {
        //Read incoming request
        body = await request.json();

        //extract transaction information
        const { 
            amount, 
            type,
            description, 
            category } = body ?? {};
    } catch (error) {
        return NextResponse.json(
            { error: "Invalid request body" },
            { status: 400 }
        ) 
    }
}