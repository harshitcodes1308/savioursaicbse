"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { AppIcon } from "@/components/ui/AppIcon";

export default function SubjectChaptersPage() {
    const params = useParams();
    const subjectId = params.id as string;

    const { data: chapters, isLoading } = trpc.content.getChaptersBySubject.useQuery({
        subjectId,
    });

    if (isLoading) {
        return (
            <div style={{ padding: "24px" }}>
                <div style={{ color: "var(--text-secondary)" }}>Loading chapters...</div>
            </div>
        );
    }

    // Get subject name from the first chapter if available, otherwise show "Subject"
    const subjectName = chapters && chapters.length > 0 ? chapters[0].subject.name : "Subject";

    return (
        <div style={{ padding: "24px", maxWidth: "1200px", margin: "0 auto" }}>
            {/* Breadcrumb */}
            <div style={{ marginBottom: "24px", fontSize: "13px" }}>
                <Link href="/dashboard/subjects" style={{ color: "var(--text-secondary)", textDecoration: "none" }}>
                    Subjects
                </Link>
                <span style={{ color: "var(--text-muted)", margin: "0 8px" }}>/</span>
                <span style={{ color: "var(--text-primary)" }}>{subjectName}</span>
            </div>

            {/* Header */}
            <div style={{ marginBottom: "32px" }}>
                <h1 style={{ fontSize: "28px", fontWeight: "700", color: "var(--text-primary)", marginBottom: "8px" }}>
                    {subjectName} - Chapters
                </h1>
                <p style={{ color: "var(--text-secondary)", fontSize: "14px" }}>
                    Select a chapter to view topics and start learning
                </p>
            </div>

            {/* Chapters List */}
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                {chapters?.map((chapter) => (
                    <div
                        key={chapter.id}
                        style={{
                            backgroundColor: "var(--bg-surface)",
                            borderRadius: "12px",
                            padding: "20px 24px",
                            border: "2px solid #374151",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between"
                        }}
                    >
                        <div style={{ flex: 1 }}>
                            <h3 style={{
                                fontSize: "16px",
                                fontWeight: "600",
                                color: "var(--text-primary)",
                                marginBottom: "8px"
                            }}>
                                Chapter {chapter.order}: {chapter.name}
                            </h3>
                            {chapter.description && (
                                <p style={{
                                    fontSize: "13px",
                                    color: "var(--text-secondary)",
                                    marginBottom: "8px"
                                }}>
                                    {chapter.description}
                                </p>
                            )}
                            <div style={{
                                display: "inline-block",
                                backgroundColor: "var(--bg-surface)",
                                padding: "4px 12px",
                                borderRadius: "16px",
                                fontSize: "12px",
                                color: "#2D81F7",
                                fontWeight: "600"
                            }}>
                                <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><AppIcon name="notebook" size={14} /> Notes coming soon</span>
                            </div>
                        </div>

                        <div style={{
                            fontSize: "32px",
                            opacity: 0.3
                        }}>
                            <AppIcon name="book" size={17} />
                        </div>
                    </div>
                ))}
            </div>

            {/* Empty State */}
            {chapters && chapters.length === 0 && (
                <div style={{
                    backgroundColor: "var(--bg-surface)",
                    borderRadius: "16px",
                    padding: "64px",
                    textAlign: "center"
                }}>
                    <div style={{ width: 64, height: 64, borderRadius: 16, margin: "0 auto 18px", display: "grid", placeItems: "center", background: "var(--accent-gold-glow)", border: "1px solid var(--accent-gold-border)", color: "var(--accent-gold)" }}><AppIcon name="book" size={31} /></div>
                    <h3 style={{ fontSize: "18px", fontWeight: "600", color: "var(--text-primary)", marginBottom: "8px" }}>
                        No Chapters Available
                    </h3>
                    <p style={{ color: "var(--text-secondary)", fontSize: "14px" }}>
                        Chapters for this subject will be added soon
                    </p>
                </div>
            )}
        </div>
    );
}
