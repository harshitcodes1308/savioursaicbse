import { NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/session";
import { prisma } from "@/lib/prisma";

/**
 * Records that a student picked the Free plan during onboarding.
 * Paid plans are only ever granted after a verified Razorpay payment,
 * so this route accepts FREE and nothing else.
 */
export async function POST(req: Request) {
    try {
        const userId = await getSessionUserId();
        if (!userId) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

        const { planType } = await req.json().catch(() => ({}));
        if (planType !== "FREE") {
            return NextResponse.json({ success: false, error: "Only the Free plan can be chosen here" }, { status: 400 });
        }

        // Never downgrade someone who has already paid.
        const user = await prisma.user.findUnique({ where: { id: userId }, select: { isPaid: true } });
        if (!user) return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
        if (!user.isPaid) {
            await prisma.user.update({ where: { id: userId }, data: { planType: "FREE" } });
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("set-plan error:", error);
        return NextResponse.json({ success: false, error: "Failed to set plan" }, { status: 500 });
    }
}
