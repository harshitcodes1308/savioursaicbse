import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { startSession } from "@/lib/session";
import { checkRateLimit, AUTH_RATE_LIMIT } from "@/lib/api-rate-limit";
import { clientIp, firstIssue, loginSchema } from "@/lib/credentials";

const INVALID = "Incorrect email or password.";

export async function POST(req: Request) {
    try {
        const rate = checkRateLimit(`login:${clientIp(req)}`, AUTH_RATE_LIMIT);
        if (!rate.allowed) {
            return NextResponse.json({ error: "Too many attempts. Try again in a minute." }, { status: 429 });
        }

        const parsed = loginSchema.safeParse(await req.json().catch(() => ({})));
        if (!parsed.success) {
            return NextResponse.json({ error: firstIssue(parsed.error) }, { status: 400 });
        }
        const { email, password } = parsed.data;

        const user = await prisma.user.findUnique({
            where: { email },
            select: { id: true, password: true, onboardingComplete: true },
        });
        if (!user?.password || !(await bcrypt.compare(password, user.password))) {
            return NextResponse.json({ error: INVALID }, { status: 401 });
        }

        await startSession(user.id);
        return NextResponse.json({ success: true, redirect: user.onboardingComplete ? "/dashboard" : "/onboarding" });
    } catch (error) {
        console.error("[auth/login]", error);
        return NextResponse.json({ error: "Could not log you in. Please try again." }, { status: 500 });
    }
}
