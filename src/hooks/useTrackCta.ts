import { trpc } from "@/lib/trpc/client";
import { useCallback } from "react";

/**
 * Returns a fire-and-forget function that tracks a CTA click server-side.
 * Errors are silently swallowed so they never block navigation.
 *
 * Usage:
 *   const trackCta = useTrackCta();
 *   <button onClick={() => { trackCta("UPGRADE_BUTTON", "dashboard"); router.push("/pricing"); }}>
 *     Upgrade
 *   </button>
 */
export function useTrackCta() {
    const mutation = trpc.analytics.trackCtaClick.useMutation();

    return useCallback(
        (ctaId: string, source?: string, metadata?: Record<string, unknown>) => {
            mutation.mutate({ ctaId, source, metadata });
        },
        [mutation]
    );
}
