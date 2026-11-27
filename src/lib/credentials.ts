import { z } from "zod";

export const signupSchema = z.object({
    name: z.string().trim().min(2, "Enter your name").max(60, "Name is too long"),
    email: z.string().trim().toLowerCase().email("Enter a valid email"),
    password: z.string().min(8, "Password must be at least 8 characters").max(72, "Password is too long"),
});

export const loginSchema = z.object({
    email: z.string().trim().toLowerCase().email("Enter a valid email"),
    password: z.string().min(1, "Enter your password").max(72),
});

/** First validation message from a failed zod parse. */
export function firstIssue(error: z.ZodError): string {
    return error.issues[0]?.message ?? "Invalid details";
}

/** Best-effort client IP for rate limiting. */
export function clientIp(req: Request): string {
    return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
}
