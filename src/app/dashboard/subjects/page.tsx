"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc/client";
import { typography } from "@/lib/typography";
import { useResponsive } from "@/hooks/useResponsive";
import { AppIcon } from "@/components/ui/AppIcon";
import { SUBJECT_COLORS } from "@/data/cbse-syllabus";

export default function SubjectsPage() {
    const { isMobile, isTablet } = useResponsive();
    const { data: subjects, isLoading } = trpc.content.getSubjects.useQuery();

    if (isLoading) {
        return (
            <div style={{
                minHeight: "100vh", background: "var(--bg-base)",
                display: "flex", alignItems: "center", justifyContent: "center",
                flexDirection: "column", gap: 16,
            }}>
                <AppIcon name="book" size={42} color="var(--accent-gold)" />
                <div style={{
                    fontSize: 15, fontWeight: 600,
                    background: "linear-gradient(135deg, #5B9DF9, #2D81F7)",
                    WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
                }}>Loading subjects...</div>
                <div style={{ width: 160, height: 3, borderRadius: 2, background: "var(--bg-elevated)", overflow: "hidden" }}>
                    <div className="animate-shimmer" style={{ width: "100%", height: "100%" }} />
                </div>
            </div>
        );
    }

    const subjectColors = SUBJECT_COLORS;

    return (
        <div style={{
            minHeight: "100vh", padding: isMobile ? "12px" : isTablet ? "20px" : "32px",
            background: "var(--bg-base)",
            boxSizing: "border-box" as const, overflowX: "hidden" as const,
        }}>
            <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
                {/* Header */}
                <div className="animate-fadeIn" style={{ marginBottom: "40px" }}>
                    <div style={{
                        display: "inline-flex", alignItems: "center", gap: 6,
                        background: "rgba(139,92,246,0.08)", border: "1px solid rgba(139,92,246,0.15)",
                        borderRadius: 20, padding: "6px 14px", fontSize: 11,
                        fontWeight: 600, color: "#5B9DF9", letterSpacing: 1,
                        textTransform: "uppercase", marginBottom: 16,
                    }}>
                        <AppIcon name="book" size={14} /> CBSE Class 10
                    </div>
                    <h1 style={{
                        fontSize: isMobile ? "22px" : "32px", fontWeight: 800, marginBottom: "8px",
                        letterSpacing: -0.5,
                        color: "var(--text-primary)",
                    }}>
                        Your Subjects
                    </h1>
                    <p style={{ color: "var(--text-muted)", fontSize: "14px" }}>
                        Browse topics, take notes, and master your CBSE syllabus
                    </p>
                </div>

                {/* Subjects Grid */}
                <div style={{
                    display: "grid",
                    gridTemplateColumns: isMobile ? "1fr" : isTablet ? "repeat(2, 1fr)" : "repeat(auto-fill, minmax(280px, 1fr))",
                    gap: isMobile ? "12px" : "20px",
                }}>
                    {subjects?.map((subject, idx) => {
                        const color = subjectColors[subject.name] || "#2D81F7";
                        return (
                            <Link
                                key={subject.id}
                                href={`/dashboard/subjects/${subject.id}`}
                                style={{ textDecoration: "none", display: "block" }}
                            >
                                <div
                                    className={`dashboard-card animate-slideInUp delay-${(idx % 4) * 100 + 100}`}
                                    style={{
                                        padding: isMobile ? "18px" : "28px",
                                        cursor: "pointer",
                                        height: "100%",
                                        display: "flex",
                                        flexDirection: "column",
                                        position: "relative",
                                        overflow: "hidden",
                                    }}
                                >

                                    {/* Icon with background */}
                                    <div style={{
                                        width: 56, height: 56, borderRadius: 16,
                                        background: `${color}10`,
                                        border: `1px solid ${color}20`,
                                        display: "flex", alignItems: "center", justifyContent: "center",
                                        fontSize: "28px", marginBottom: "18px",
                                        position: "relative",
                                    }}>
                                        <AppIcon name="book" size={27} color={color} />
                                    </div>

                                    {/* Subject Name */}
                                    <h3 style={{
                                        fontSize: "17px", fontWeight: 700,
                                        color: "var(--text-primary)", marginBottom: "8px",
                                        letterSpacing: -0.3,
                                    }}>
                                        {subject.name}
                                    </h3>

                                    {/* Description */}
                                    <p style={{
                                        fontSize: "13px", color: "var(--text-muted)",
                                        lineHeight: "1.5", flex: 1,
                                    }}>
                                        {subject.description || `Study ${subject.name} for CBSE exams`}
                                    </p>

                                    {/* Footer */}
                                    <div style={{
                                        marginTop: "18px", paddingTop: "16px",
                                        borderTop: "1px solid rgba(255,255,255,0.04)",
                                        display: "flex", alignItems: "center", justifyContent: "space-between",
                                    }}>
                                        <span style={{
                                            fontSize: "12px", fontWeight: 600,
                                            color,
                                        }}>
                                            View Chapters →
                                        </span>
                                        <div style={{
                                            width: 28, height: 28, borderRadius: 8,
                                            background: `${color}10`, border: `1px solid ${color}20`,
                                            display: "flex", alignItems: "center", justifyContent: "center",
                                            fontSize: 12, color: color,
                                        }}>→</div>
                                    </div>
                                </div>
                            </Link>
                        );
                    })}
                </div>

                {/* Empty State */}
                {subjects && subjects.length === 0 && (
                    <div className="dashboard-card animate-fadeIn" style={{
                        padding: "64px", textAlign: "center",
                    }}>
                        <AppIcon name="book" size={48} color="var(--accent-gold)" style={{ margin: "0 auto 16px" }} />
                        <h3 style={{
                            fontSize: "18px", fontWeight: 700,
                            color: "var(--text-primary)",
                            marginBottom: "8px",
                        }}>
                            No Subjects Available
                        </h3>
                        <p style={{ color: "var(--text-muted)", fontSize: "14px" }}>
                            Run the database seed script to add CBSE subjects
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
