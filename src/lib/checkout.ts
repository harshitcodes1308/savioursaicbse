"use client";

/** Plans a student can pick on the pricing / onboarding screens. */
export type PaidPlanKey = "PRO" | "BUNDLE";

const DESCRIPTIONS: Record<PaidPlanKey, string> = {
    PRO: "Pro Access: ₹99 one-time",
    BUNDLE: "Sidekick Bundle: all e-books + Pro, ₹299 one-time",
};

function loadRazorpay(): Promise<boolean> {
    return new Promise((resolve) => {
        if ((window as any).Razorpay) { resolve(true); return; }
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
    });
}

/**
 * Opens Razorpay for a one-time Pro (₹99) or Sidekick Bundle (₹299) order,
 * verifies it server-side, then calls `onVerified`. `onDone` always runs once
 * the flow ends (success, failure or dismissal) so callers can reset UI.
 */
export async function startPlanCheckout(
    plan: PaidPlanKey,
    prefill: { name?: string; email?: string },
    onVerified: () => void,
    onDone?: () => void,
) {
    if (!(await loadRazorpay())) {
        alert("Razorpay SDK failed to load. Are you online?");
        onDone?.();
        return;
    }

    try {
        const orderRes = await fetch("/api/create-order", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ type: plan === "BUNDLE" ? "EBOOK_BUNDLE" : "PRO" }),
        });
        const orderData = await orderRes.json();
        if (!orderData.success) {
            alert(`Payment Error: ${orderData.error}`);
            onDone?.();
            return;
        }

        const paymentObject = new (window as any).Razorpay({
            key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "",
            amount: orderData.order.amount,
            currency: orderData.order.currency,
            name: "Saviours AI",
            description: DESCRIPTIONS[plan],
            order_id: orderData.order.id,
            prefill,
            theme: { color: "#2D81F7" },
            modal: { ondismiss: () => onDone?.() },
            handler: async (response: any) => {
                try {
                    const { verifyPaymentAction } = await import("@/actions/verify-payment");
                    const result = await verifyPaymentAction(response);
                    if (result.success) onVerified();
                    else alert("Payment verification failed: " + result.error);
                } catch {
                    alert("Verification failed. Please contact support if money was deducted.");
                }
                onDone?.();
            },
        });
        paymentObject.on("payment.failed", () => onDone?.());
        paymentObject.open();
    } catch {
        alert("Payment failed. Please try again.");
        onDone?.();
    }
}
