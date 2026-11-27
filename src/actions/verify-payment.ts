"use server";

import crypto from "crypto";
import Razorpay from "razorpay";
import { getSessionUserId } from "@/lib/session";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { applyEbookPurchase, applyProPurchase, isEbookPurchaseType } from "@/lib/ebook-purchases";
import { ORDER_PRICES, isOrderPurchaseType } from "@/lib/pricing";

interface RazorpayResponse {
    razorpay_order_id?: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
}

/**
 * Verifies a one-time Razorpay order (Pro ₹99, e-book ₹49, Bundle ₹299,
 * LNB ₹19) and grants what was paid for. Safe to run alongside the webhook:
 * every grant is idempotent.
 */
export async function verifyPaymentAction(response: RazorpayResponse) {
    try {
        const userId = await getSessionUserId();
        if (!userId) {
            return { success: false, error: "User not authenticated" };
        }

        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = response;
        if (!razorpay_order_id) {
            return { success: false, error: "Missing order id" };
        }

        const key_secret = process.env.RAZORPAY_KEY_SECRET;
        const key_id = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID;
        if (!key_secret || !key_id) {
            console.error("Razorpay keys are missing");
            return { success: false, error: "Server configuration error" };
        }

        // Order signature: order_id|payment_id
        const expected = crypto
            .createHmac("sha256", key_secret)
            .update(razorpay_order_id + "|" + razorpay_payment_id)
            .digest("hex");
        const expectedBuf = Buffer.from(expected, "hex");
        const signatureBuf = Buffer.from(razorpay_signature || "", "hex");
        if (expectedBuf.length !== signatureBuf.length || !crypto.timingSafeEqual(expectedBuf, signatureBuf)) {
            return { success: false, error: "Payment verification failed" };
        }

        // Read trusted order details from Razorpay (notes are set server-side)
        const razorpay = new Razorpay({ key_id, key_secret });
        const order = await razorpay.orders.fetch(razorpay_order_id);
        const purchaseType = order.notes?.purchaseType as string | undefined;
        const orderUserId = order.notes?.userId as string | undefined;

        if (!isOrderPurchaseType(purchaseType)) {
            return { success: false, error: "Order validation failed" };
        }
        const expectedAmount = ORDER_PRICES[purchaseType];
        if (
            orderUserId !== userId ||
            Number(order.amount) !== expectedAmount ||
            Number(order.notes?.expectedAmount) !== expectedAmount
        ) {
            return { success: false, error: "Order validation failed" };
        }

        if (purchaseType === "LNB_CHEMISTRY") {
            await prisma.user.update({ where: { id: userId }, data: { lnbChemistryUnlocked: true } });
        } else if (isEbookPurchaseType(purchaseType)) {
            await applyEbookPurchase(userId, purchaseType, order.notes?.ebookId as string | undefined);
        } else {
            await applyProPurchase(userId);
        }

        revalidatePath("/dashboard");
        revalidatePath("/dashboard/ebooks");
        return { success: true };
    } catch (error) {
        console.error("Payment Verification Error:", error);
        return { success: false, error: "Verification failed" };
    }
}
