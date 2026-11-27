import { SignJWT, jwtVerify } from "jose";

/**
 * Edge-safe session token helpers (used by middleware and server code).
 * The token only carries the user id; plan and profile are always read
 * fresh from the database, so a purchase never leaves a stale session.
 */

export const SESSION_COOKIE = "sv-session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

function secretKey(): Uint8Array {
    const value =
        process.env.JWT_SECRET ??
        (process.env.NODE_ENV !== "production" ? "saviours-local-dev-secret" : undefined);
    if (!value) throw new Error("JWT_SECRET environment variable is not set");
    return new TextEncoder().encode(value + "-student-session");
}

export async function createSessionToken(userId: string): Promise<string> {
    return new SignJWT({})
        .setProtectedHeader({ alg: "HS256" })
        .setSubject(userId)
        .setIssuedAt()
        .setExpirationTime(`${SESSION_MAX_AGE}s`)
        .sign(secretKey());
}

/** Returns the user id for a valid token, or null. */
export async function verifySessionToken(token: string | undefined | null): Promise<string | null> {
    if (!token) return null;
    try {
        const { payload } = await jwtVerify(token, secretKey());
        return typeof payload.sub === "string" ? payload.sub : null;
    } catch {
        return null;
    }
}
