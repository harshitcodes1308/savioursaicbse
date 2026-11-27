import { z } from "zod";
import { createTRPCRouter, protectedProcedure, publicProcedure } from "@/server/trpc";

/**
 * Analytics router - tracks CTA clicks and key user events.
 * Uses the existing AuditLog table (action: "CTA_CLICK", metadata: { ... }).
 */
export const analyticsRouter = createTRPCRouter({

    /**
     * Track a CTA click (e.g., Upgrade button, Start for Free, etc.)
     * Works for logged-in users — stores userId + context.
     */
    trackCtaClick: protectedProcedure
        .input(z.object({
            /** e.g. "UPGRADE_BUTTON", "PRICING_CTA", "PAYMENT_WARNING_BANNER" */
            ctaId: z.string().max(64),
            /** page or component where the click happened */
            source: z.string().max(128).optional(),
            /** any extra context */
            metadata: z.record(z.string(), z.unknown()).optional(),
        }))
        .mutation(async ({ ctx, input }) => {
            await ctx.prisma.auditLog.create({
                data: {
                    userId: ctx.user.id,
                    action: "CTA_CLICK",
                    metadata: {
                        ctaId: input.ctaId,
                        source: input.source ?? "unknown",
                        ...(input.metadata ?? {}),
                    },
                },
            });
            return { ok: true };
        }),

    /**
     * Track a CTA click for anonymous / unauthenticated visitors.
     * Stores no userId — just the event in a separate audit-log row with userId = "anonymous".
     * We piggyback on AuditLog for simplicity; userId is a required field so we use a sentinel.
     */
    trackAnonymousCtaClick: publicProcedure
        .input(z.object({
            ctaId: z.string().max(64),
            source: z.string().max(128).optional(),
        }))
        .mutation(async ({ ctx, input }) => {
            // Only log if we have a configured anonymous sentinel user, else no-op
            // We store as an audit log note without a user FK by skipping prisma relation
            // Instead write to a simple JSON column via raw — but since AuditLog.userId is required,
            // we track anonymous events using the existing user if logged in, else skip silently.
            // Anonymous clicks are captured client-side via the landing page.
            const anonUserId = process.env.ANALYTICS_ANON_USER_ID;
            if (!anonUserId) return { ok: true }; // graceful no-op
            await ctx.prisma.auditLog.create({
                data: {
                    userId: anonUserId,
                    action: "CTA_CLICK_ANON",
                    metadata: {
                        ctaId: input.ctaId,
                        source: input.source ?? "landing",
                    },
                },
            });
            return { ok: true };
        }),

    /**
     * Admin: get a summary of CTA clicks grouped by ctaId + date.
     * Used in a future admin analytics dashboard.
     */
    getCtaStats: protectedProcedure
        .input(z.object({
            days: z.number().min(1).max(90).default(30),
        }))
        .query(async ({ ctx, input }) => {
            const since = new Date();
            since.setDate(since.getDate() - input.days);

            const logs = await ctx.prisma.auditLog.findMany({
                where: {
                    action: { in: ["CTA_CLICK", "CTA_CLICK_ANON"] },
                    timestamp: { gte: since },
                },
                select: {
                    metadata: true,
                    timestamp: true,
                    userId: true,
                },
                orderBy: { timestamp: "desc" },
                take: 5000,
            });

            // Group by ctaId
            const grouped: Record<string, { count: number; uniqueUsers: Set<string>; latestClick: Date }> = {};
            for (const log of logs) {
                const meta = log.metadata as any;
                const ctaId = meta?.ctaId ?? "unknown";
                if (!grouped[ctaId]) {
                    grouped[ctaId] = { count: 0, uniqueUsers: new Set(), latestClick: log.timestamp };
                }
                grouped[ctaId].count++;
                grouped[ctaId].uniqueUsers.add(log.userId);
                if (log.timestamp > grouped[ctaId].latestClick) {
                    grouped[ctaId].latestClick = log.timestamp;
                }
            }

            return Object.entries(grouped).map(([ctaId, data]) => ({
                ctaId,
                totalClicks: data.count,
                uniqueUsers: data.uniqueUsers.size,
                latestClick: data.latestClick,
            })).sort((a, b) => b.totalClicks - a.totalClicks);
        }),
});
