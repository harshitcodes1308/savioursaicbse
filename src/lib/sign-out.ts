"use client";

/** Ends the student session and returns to the landing page. */
export async function signOut(): Promise<void> {
    try {
        await fetch("/api/auth/logout", { method: "POST" });
    } finally {
        window.location.href = "/";
    }
}
