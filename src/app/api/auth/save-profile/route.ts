import { NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
    try {
        const userId = await getSessionUserId();
        if (!userId) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

        const { name, phone } = await req.json();

        await prisma.user.update({
            where: { id: userId },
            data: { name, phone }
        });

        return NextResponse.json({ success: true });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
