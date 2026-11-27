import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { applyEbookPurchase, applyProPurchase, isEbookPurchaseType } from "@/lib/ebook-purchases";
import { ORDER_PRICES, isOrderPurchaseType } from "@/lib/pricing";

/**
 * POST /api/razorpay/webhook
 *
 * Backup for client-side verification: grants one-time purchases even if the
 * student closes the tab before `verifyPaymentAction` runs. All grants are
 * idempotent, so running both is safe.
 *
 * Configure in Razorpay Dashboard → Webhooks:
 *   URL:    https://cbse.saviours.pro/api/razorpay/webhook
 *   Secret: RAZORPAY_WEBHOOK_SECRET
 *   Events: payment.captured (payment.failed optional, logged only)
 */
export async function POST(req: NextRequest) {
    try {
        const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
        if (!webhookSecret) {
            console.error("[razorpay-webhook] RAZORPAY_WEBHOOK_SECRET missing");
            return NextResponse.json({ error: "Webhook not configured" }, { status: 503 });
        }

        const rawBody = await req.text();
        const signature = req.headers.get("x-razorpay-signature") || "";

        const expected = crypto.createHmac("sha256", webhookSecret).update(rawBody).digest("hex");
        const expectedBuf = Buffer.from(expected, "hex");
        const signatureBuf = Buffer.from(signature, "hex");
        if (expectedBuf.length !== signatureBuf.length || !crypto.timingSafeEqual(expectedBuf, signatureBuf)) {
            console.error("[razorpay-webhook] Invalid signature");
            return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
        }

        const payload = JSON.parse(rawBody);
        const event: string = payload.event;

        if (event === "payment.captured") {
            const payment = payload.payload?.payment?.entity;
            const notes = payment?.notes;
            const purchaseType = notes?.purchaseType;
            const notesUserId: string | undefined = notes?.userId;
            const paymentAmount = Number(payment?.amount || 0);

            if (!isOrderPurchaseType(purchaseType)) {
                console.log("[razorpay-webhook] Ignoring payment without a known purchaseType:", payment?.id);
                return NextResponse.json({ received: true });
            }
            const expectedAmount = ORDER_PRICES[purchaseType];
            if (paymentAmount !== expectedAmount || Number(notes?.expectedAmount) !== expectedAmount) {
                console.error(`[razorpay-webhook] Amount ${paymentAmount} does not match ${purchaseType} for ${payment?.id}`);
                return NextResponse.json({ received: true });
            }

            const user = notesUserId
                ? await prisma.user.findUnique({ where: { id: notesUserId }, select: { id: true } })
                : null;
            if (!user) {
                console.error("[razorpay-webhook] No user for captured payment", payment?.id);
                return NextResponse.json({ received: true });
            }

            if (purchaseType === "LNB_CHEMISTRY") {
                await prisma.user.update({ where: { id: user.id }, data: { lnbChemistryUnlocked: true } });
            } else if (isEbookPurchaseType(purchaseType)) {
                await applyEbookPurchase(user.id, purchaseType, notes?.ebookId);
            } else {
                await applyProPurchase(user.id);
            }
            console.log(`[razorpay-webhook] ${purchaseType} granted to ${user.id}`);
            return NextResponse.json({ received: true });
        }

        if (event === "payment.failed") {
            console.warn("[razorpay-webhook] Payment failed:", payload.payload?.payment?.entity?.id);
        }

        return NextResponse.json({ received: true });
    } catch (error) {
        console.error("[razorpay-webhook] Error:", error);
        return NextResponse.json({ error: "Webhook handler error" }, { status: 500 });
    }
}
