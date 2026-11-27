"use server";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { revalidatePath } from "next/cache";

type PlanAction = "FREE" | "PRO" | "BUNDLE";

/**
 * Admin-only action: Update a user's subscription plan.
 * Sets all relevant fields (isPaid, planType, subscriptionStatus, subscriptionExpiry)
 * in a single atomic operation.
 *
 * @param customExpiryDays - Optional: override the default expiry days (30 for monthly, 365 for yearly)
 */
export async function adminUpdateUserPlan(userId: string, plan: PlanAction, customExpiryDays?: number) {
    // Auth: Only admins can do this
    const admin = await getCurrentUser();
    if (!admin || admin.role !== "ADMIN") {
        return { success: false, error: "Unauthorized" };
    }

    try {
        if (plan === "FREE") {
            await prisma.user.update({
                where: { id: userId },
                data: {
                    isPaid: false,
                    planType: "FREE",
                    subscriptionStatus: "ACTIVE",
                    subscriptionExpiry: null,
                },
            });
        } else if (plan === "PRO") {
            const days = customExpiryDays ?? daysUntilBoardsEnd();
            const expiry = new Date();
            expiry.setDate(expiry.getDate() + days);

            await prisma.user.update({
                where: { id: userId },
                data: {
                    isPaid: true,
                    planType: "PRO",
                    subscriptionStatus: "ACTIVE",
                    subscriptionExpiry: expiry,
                },
            });
        } else if (plan === "BUNDLE") {
            const days = customExpiryDays ?? daysUntilBoardsEnd();
            const expiry = new Date();
            expiry.setDate(expiry.getDate() + days);

            await prisma.user.update({
                where: { id: userId },
                data: {
                    isPaid: true,
                    planType: "BUNDLE",
                    ebooksUnlocked: true,
                    ebooksUnlockedAt: new Date(),
                    ebooksUnlockSource: "ADMIN",
                    subscriptionStatus: "ACTIVE",
                    subscriptionExpiry: expiry,
                },
            });
        }

        revalidatePath("/admin/users");
        return { success: true };
    } catch (error) {
        console.error("Admin plan update error:", error);
        return { success: false, error: "Failed to update plan" };
    }
}

/** Paid plans run until CBSE boards end (31 Mar 2027). */
function daysUntilBoardsEnd(): number {
    const end = new Date("2027-03-31T23:59:59+05:30").getTime();
    return Math.max(1, Math.ceil((end - Date.now()) / 86_400_000));
}
