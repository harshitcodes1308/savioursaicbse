import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { startSession } from "@/lib/session";
import { checkRateLimit, AUTH_RATE_LIMIT } from "@/lib/api-rate-limit";
import { clientIp, firstIssue, signupSchema } from "@/lib/credentials";

export async function POST(req: Request) {
    try {
        const rate = checkRateLimit(`signup:${clientIp(req)}`, AUTH_RATE_LIMIT);
        if (!rate.allowed) {
            return NextResponse.json({ error: "Too many attempts. Try again in a minute." }, { status: 429 });
        }

        const parsed = signupSchema.safeParse(await req.json().catch(() => ({})));
        if (!parsed.success) {
            return NextResponse.json({ error: firstIssue(parsed.error) }, { status: 400 });
        }
        const { name, email, password } = parsed.data;

        const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
        if (existing) {
            return NextResponse.json({ error: "An account with this email already exists. Log in instead." }, { status: 409 });
        }

        const user = await prisma.user.create({
            data: {
                name,
                email,
                password: await bcrypt.hash(password, 10),
                role: "STUDENT",
                authProvider: "credentials",
                planType: "FREE",
                subscriptionStatus: "ACTIVE",
                onboardingComplete: false,
            },
            select: { id: true },
        });

        await startSession(user.id);
        return NextResponse.json({ success: true, redirect: "/onboarding" });
    } catch (error) {
        console.error("[auth/signup]", error);
        return NextResponse.json({ error: "Could not create your account. Please try again." }, { status: 500 });
    }
}
