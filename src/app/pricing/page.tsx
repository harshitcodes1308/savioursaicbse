"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { useResponsive } from "@/hooks/useResponsive";
import dynamic from "next/dynamic";
import { startPlanCheckout, type PaidPlanKey } from "@/lib/checkout";

const AnimatedGlassyPricing = dynamic(() => import("@/components/ui/animated-glassy-pricing"), { ssr: false });

export default function PricingPage() {
    const router = useRouter();
    const { isMobile } = useResponsive();
    const { data: session } = trpc.auth.getSession.useQuery();
    const userName = (session?.user as any)?.name || "";
    const userEmail = (session?.user as any)?.email || "";

    const [submitting, setSubmitting] = useState(false);

    async function handleFreePlan() {
        setSubmitting(true);
        try {
            await fetch("/api/auth/set-plan", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ planType: "FREE" }),
            });
            router.push("/dashboard");
        } catch {
            setSubmitting(false);
        }
    }

    function handlePlanSelect(plan: "FREE" | PaidPlanKey) {
        if (submitting) return;
        if (plan === "FREE") {
            handleFreePlan();
            return;
        }
        setSubmitting(true);
        startPlanCheckout(plan, { name: userName, email: userEmail }, () => router.push("/dashboard"), () => setSubmitting(false));
    }

    return (
        <div data-theme="light" style={{ width: "100vw", height: "100vh", position: "relative" }}>
            <AnimatedGlassyPricing
                isMobile={isMobile}
                onSelectPlan={handlePlanSelect}
                userName={userName}
            />
        </div>
    );
}
