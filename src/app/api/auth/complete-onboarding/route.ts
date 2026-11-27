import { NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function POST() {
    try {
        const userId = await getSessionUserId();
        if (!userId) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

        await prisma.user.update({
            where: { id: userId },
            data: { onboardingComplete: true }
        });

        return NextResponse.json({ success: true });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
