"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { RazorpayButton } from "@/components/RazorpayButton";
import { EBOOK_BUNDLE_FEATURES, EBOOK_BUNDLE_PRICE } from "@/lib/ebook-access";

interface UpgradePromptProps {
    featureName: string;
    description: string;
    onClose?: () => void;
    type?: "PRO" | "LNB_CHEMISTRY";
}

const PRO_FEATURES = [
    "Customise Test builder",
    "ChronoScroll",
    "Date Battle Arena",
    "Access until boards end (March 2027)",
];

const BUNDLE_FEATURES = [
    ...EBOOK_BUNDLE_FEATURES,
    ...PRO_FEATURES.slice(0, 3),
];

const PLAN_PRICES = { PRO: 99, BUNDLE: EBOOK_BUNDLE_PRICE } as const;

const LNB_FEATURES = [
    "120 vital Numericals (4 Sets)",
    "80 crucial Formulas",
    "40 important Definitions",
    "Unlimited Chemistry Re-rolls",
];

export function UpgradePrompt({ featureName, description, onClose, type = "PRO" }: UpgradePromptProps) {
    const router = useRouter();
    const { data: session } = trpc.auth.getSession.useQuery();
    const [selectedPlan, setSelectedPlan] = useState<"PRO" | "BUNDLE">("BUNDLE");
    const user = session?.user;

    const handleClose = () => {
        if (onClose) onClose();
        else router.push("/dashboard");
    };

    return (
        <div style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            background: "rgba(10,10,15,0.96)",
            backdropFilter: "blur(24px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "24px",
            animation: "pageEnter 0.3s ease-out both",
        }}>
            <div style={{
                width: "100%",
                maxWidth: type === "LNB_CHEMISTRY" ? 440 : 560,
                background: "var(--bg-surface)",
                border: "1px solid var(--bg-border)",
                borderRadius: 24,
                overflow: "hidden",
                position: "relative",
            }}>
                {/* Close button */}
                <button
                    onClick={handleClose}
                    style={{
                        position: "absolute",
                        top: 16, right: 16,
                        width: 32, height: 32,
                        borderRadius: "50%",
                        background: "var(--bg-base)",
                        border: "1px solid var(--bg-border)",
                        color: "var(--text-muted)",
                        fontSize: 14,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        zIndex: 10,
                    }}
                >
                    ✕
                </button>

                {/* Gold top accent line */}
                <div style={{
                    height: 2,
                    background: "linear-gradient(90deg, transparent, var(--accent-gold), transparent)",
                }} />

                <div style={{ padding: "32px 32px 28px" }}>
                    {/* Header */}
                    <div style={{ marginBottom: 24, paddingRight: 32 }}>
                        <div style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 8,
                            padding: "5px 12px",
                            background: "rgba(45,129,247,0.1)",
                            border: "1px solid rgba(45,129,247,0.2)",
                            borderRadius: 100,
                            marginBottom: 14,
                        }}>
                            <span style={{ fontFamily: "var(--font-body)", fontSize: 10, fontWeight: 700, color: "var(--accent-gold)", letterSpacing: "0.1em", textTransform: "uppercase" }}>
                                {type === "LNB_CHEMISTRY" ? "Chemistry Unlock" : "Upgrade Required"}
                            </span>
                        </div>
                        <h2 style={{
                            fontFamily: "var(--font-display)",
                            fontSize: 26,
                            fontWeight: 700,
                            color: "var(--text-primary)",
                            letterSpacing: "-0.02em",
                            margin: "0 0 8px",
                        }}>
                            {type === "LNB_CHEMISTRY" ? "Unlock Chemistry Sets" : featureName}
                        </h2>
                        <p style={{
                            fontFamily: "var(--font-body)",
                            fontSize: 14,
                            color: "var(--text-muted)",
                            lineHeight: 1.6,
                            margin: 0,
                        }}>
                            {description}
                        </p>
                    </div>

                    {type === "LNB_CHEMISTRY" ? (
                        /* ── LNB Chemistry one-time ── */
                        <>
                            <div style={{
                                background: "var(--bg-base)",
                                border: "1px solid var(--bg-border)",
                                borderRadius: 14,
                                padding: "20px",
                                marginBottom: 20,
                            }}>
                                <div style={{ marginBottom: 12 }}>
                                    {LNB_FEATURES.map((f, i) => (
                                        <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 0" }}>
                                            <span style={{ width: 16, height: 16, borderRadius: 4, background: "rgba(45,129,247,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, color: "var(--accent-gold)", flexShrink: 0 }}>✓</span>
                                            <span style={{ fontFamily: "var(--font-body)", fontSize: 13, color: "var(--text-secondary)" }}>{f}</span>
                                        </div>
                                    ))}
                                </div>
                                <div style={{ paddingTop: 12, borderTop: "1px solid var(--bg-border)" }}>
                                    <span style={{ fontFamily: "var(--font-display)", fontSize: 32, fontWeight: 700, color: "var(--text-primary)" }}>₹19</span>
                                    <span style={{ fontFamily: "var(--font-body)", fontSize: 13, color: "var(--text-muted)", marginLeft: 6 }}>one-time</span>
                                </div>
                            </div>
                            <RazorpayButton
                                type="LNB_CHEMISTRY"
                                email={(user as any)?.email || ""}
                                name={(user as any)?.name || ""}
                                buttonText="Pay ₹19 & Unlock →"
                                onSuccess={() => { if (onClose) onClose(); router.refresh(); }}
                            />
                        </>
                    ) : (
                        /* ── One-time plans ── */
                        <>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 20 }}>
                                {(["PRO", "BUNDLE"] as const).map(plan => {
                                    const isSelected = selectedPlan === plan;
                                    const isBundle = plan === "BUNDLE";
                                    return (
                                        <button
                                            key={plan}
                                            onClick={() => setSelectedPlan(plan)}
                                            style={{
                                                padding: "14px 16px",
                                                borderRadius: 12,
                                                background: isSelected ? "rgba(45,129,247,0.08)" : "var(--bg-base)",
                                                border: `1px solid ${isSelected ? "var(--accent-gold-border)" : "var(--bg-border)"}`,
                                                cursor: "pointer",
                                                textAlign: "left",
                                                transition: "all 0.15s ease",
                                                position: "relative",
                                            }}
                                        >
                                            {isBundle && (
                                                <div style={{
                                                    position: "absolute",
                                                    top: -8, right: 8,
                                                    background: "var(--accent-gold)",
                                                    color: "#fff",
                                                    fontFamily: "var(--font-body)",
                                                    fontSize: 8, fontWeight: 700,
                                                    letterSpacing: "0.06em",
                                                    textTransform: "uppercase",
                                                    padding: "2px 8px",
                                                    borderRadius: 100,
                                                }}>
                                                    Best Value
                                                </div>
                                            )}
                                            <div style={{ fontFamily: "var(--font-body)", fontSize: 11, fontWeight: 600, color: "var(--text-muted)", marginBottom: 2 }}>
                                                {isBundle ? "Sidekick Bundle" : "Pro"}
                                            </div>
                                            <div style={{ fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 700, color: isSelected ? "var(--accent-gold)" : "var(--text-primary)", letterSpacing: "-0.02em" }}>
                                                ₹{PLAN_PRICES[plan]}
                                            </div>
                                            <div style={{ fontFamily: "var(--font-body)", fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>
                                                {isBundle ? "one-time · Pro + all e-books" : "one-time"}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>

                            <div style={{
                                background: "var(--bg-base)",
                                border: "1px solid var(--bg-border)",
                                borderRadius: 12,
                                padding: "16px",
                                marginBottom: 20,
                            }}>
                                {(selectedPlan === "BUNDLE" ? BUNDLE_FEATURES : PRO_FEATURES).map((f, i) => (
                                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "5px 0" }}>
                                        <span style={{ width: 14, height: 14, borderRadius: 3, background: "rgba(45,129,247,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 8, color: "var(--accent-gold)", flexShrink: 0 }}>✓</span>
                                        <span style={{ fontFamily: "var(--font-body)", fontSize: 13, color: "var(--text-secondary)" }}>{f}</span>
                                    </div>
                                ))}
                            </div>

                            <RazorpayButton
                                type={selectedPlan === "BUNDLE" ? "EBOOK_BUNDLE" : "PRO"}
                                email={(user as any)?.email || ""}
                                name={(user as any)?.name || ""}
                                buttonText={selectedPlan === "BUNDLE" ? `Get the Bundle - ₹${PLAN_PRICES.BUNDLE} →` : `Get Pro - ₹${PLAN_PRICES.PRO} →`}
                                onSuccess={() => { if (onClose) onClose(); router.refresh(); }}
                            />
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
