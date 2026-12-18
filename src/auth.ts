import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const COOKIE_NAME = "budget_tracker_session";
const TOKEN_ISSUER = "budget-tracker";
const TOKEN_AUDIENCE = "budget-tracker-users";
const SESSION_DURATION = 60 * 60 * 24 * 7; // 7 days

function getSecretKey() {
    const secret = process.env.JWT_SECRET;

    if (!secret) {
        throw new Error("JWT_SECRET is not configured");
    }

    return new TextEncoder().encode(secret);
}

// Generate a signed JWT
export async function createSessionToken(user: {
    id: string;
    email: string;
}) {
    return new SignJWT({
        email: user.email,
    })
        .setProtectedHeader({ alg: "HS256" })
        .setSubject(user.id)
        .setIssuedAt()
        .setIssuer(TOKEN_ISSUER)
        .setAudience(TOKEN_AUDIENCE)
        .setExpirationTime("7d")
        .sign(getSecretKey());
}

// Verify a JWT
export async function verifySessionToken(token: string) {
    try {
        const { payload } = await jwtVerify(token, getSecretKey(), {
            algorithms: ["HS256"],
            issuer: TOKEN_ISSUER,
            audience: TOKEN_AUDIENCE,
        });

        if (
            typeof payload.sub !== "string" ||
            typeof payload.email !== "string"
        ) {
            return null;
        }

        return {
            userId: payload.sub,
            email: payload.email,
        };
    } catch {
        return null;
    }
}

// Get the current session from the cookie
export async function getSession() {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;

    if (!token) {
        return null;
    }

    return verifySessionToken(token);
}

export { COOKIE_NAME, SESSION_DURATION };
