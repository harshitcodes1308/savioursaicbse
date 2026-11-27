import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { getSessionUserId } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, PAYMENT_RATE_LIMIT } from "@/lib/api-rate-limit";
import { isEbookId, ownsEbook } from "@/lib/ebook-access";
import { ORDER_PRICES, type OrderPurchaseType } from "@/lib/pricing";

/**
 * Creates a one-time Razorpay order.
 *   PRO           ₹99   Pro plan until boards end
 *   EBOOK_SINGLE  ₹49   one Sidekick e-book (body.ebookId)
 *   EBOOK_BUNDLE  ₹299  every Sidekick e-book + Pro
 *   LNB_CHEMISTRY ₹19   Last Night Before chemistry sets
 */
export async function POST(req: Request) {
    try {
        const body = await req.json().catch(() => ({}));
        const requested = String(body.type || "PRO");
        const purchaseType: OrderPurchaseType =
            requested === "LNB_CHEMISTRY" ? "LNB_CHEMISTRY" :
            requested === "EBOOK_SINGLE" ? "EBOOK_SINGLE" :
            requested === "EBOOK_BUNDLE" || requested === "BUNDLE" ? "EBOOK_BUNDLE" :
            "PRO";
        const ebookId = purchaseType === "EBOOK_SINGLE" ? body.ebookId : null;
        if (purchaseType === "EBOOK_SINGLE" && !isEbookId(ebookId)) {
            return NextResponse.json({ error: "Unknown ebook" }, { status: 400 });
        }

        const userId = await getSessionUserId();
        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const rateCheck = checkRateLimit(`payment:${userId}`, PAYMENT_RATE_LIMIT);
        if (!rateCheck.allowed) {
            return NextResponse.json({ error: "Too many payment attempts. Please try again later." }, { status: 429 });
        }

        const dbUser = await prisma.user.findUnique({
            where: { id: userId },
            select: { email: true, isPaid: true, planType: true, lnbChemistryUnlocked: true, ebooksUnlocked: true, ebooksOwned: true },
        });
        if (!dbUser) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        const hasPro = dbUser.isPaid && (dbUser.planType === "PRO" || dbUser.planType === "BUNDLE");
        if (purchaseType === "PRO" && hasPro) {
            return NextResponse.json({ error: "You already have Pro access" }, { status: 409 });
        }
        if (purchaseType === "LNB_CHEMISTRY" && (dbUser.isPaid || dbUser.lnbChemistryUnlocked)) {
            return NextResponse.json({ error: "You already have access to all Chemistry sets" }, { status: 409 });
        }
        if (purchaseType === "EBOOK_SINGLE" && ownsEbook(dbUser, ebookId)) {
            return NextResponse.json({ error: "You already own this ebook" }, { status: 409 });
        }
        if (purchaseType === "EBOOK_BUNDLE" && dbUser.ebooksUnlocked && dbUser.planType === "BUNDLE") {
            return NextResponse.json({ error: "You already have the Sidekick bundle" }, { status: 409 });
        }

        const amountPaise = ORDER_PRICES[purchaseType];

        const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID;
        const keySecret = process.env.RAZORPAY_KEY_SECRET;
        if (!keyId || !keySecret) {
            console.error("Razorpay credentials missing");
            return NextResponse.json({ error: "Payment service unavailable" }, { status: 503 });
        }

        const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
        const order = await razorpay.orders.create({
            amount: amountPaise,
            currency: "INR",
            receipt: `rcpt_${Date.now().toString().slice(-10)}_${userId.slice(-5)}`,
            payment_capture: true,
            notes: {
                userId,
                userEmail: dbUser.email,
                expectedAmount: amountPaise.toString(),
                purchaseType,
                ...(ebookId ? { ebookId } : {}),
            },
        });

        return NextResponse.json({ success: true, order, discount: null });
    } catch (error) {
        console.error("Razorpay Order Error:", error);
        return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
    }
}
