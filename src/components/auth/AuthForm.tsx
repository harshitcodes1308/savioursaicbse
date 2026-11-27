"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useResponsive } from "@/hooks/useResponsive";

type Mode = "login" | "signup";

const COPY: Record<Mode, { title: string; subtitle: string; cta: string; busy: string; switchText: string; switchLink: string; switchHref: string }> = {
  login: {
    title: "Welcome back",
    subtitle: "Log in to continue your board prep.",
    cta: "Log in",
    busy: "Logging in…",
    switchText: "New to Saviours AI?",
    switchLink: "Create an account",
    switchHref: "/signup",
  },
  signup: {
    title: "Create your account",
    subtitle: "Start free. No card needed.",
    cta: "Create account",
    busy: "Creating account…",
    switchText: "Already have an account?",
    switchLink: "Log in",
    switchHref: "/login",
  },
};

/** Only allow same-site relative redirects from ?next=. */
function safeNext(): string | null {
  if (typeof window === "undefined") return null;
  const next = new URLSearchParams(window.location.search).get("next");
  return next && next.startsWith("/") && !next.startsWith("//") ? next : null;
}

export function AuthForm({ mode }: { mode: Mode }) {
  const { isMobile } = useResponsive();
  const copy = COPY[mode];
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (loading) return;
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mode === "signup" ? { name, email, password } : { email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setError(data.error || "Something went wrong. Please try again.");
        setLoading(false);
        return;
      }
      // Full navigation so every server component sees the new session cookie.
      const next = data.redirect === "/dashboard" ? safeNext() ?? "/dashboard" : data.redirect;
      window.location.assign(next || "/dashboard");
    } catch {
      setError("Network error. Check your connection and try again.");
      setLoading(false);
    }
  }

  const label: React.CSSProperties = {
    display: "block", fontFamily: "var(--font-body)", fontSize: 13, fontWeight: 600,
    color: "var(--text-primary)", marginBottom: 6,
  };

  return (
    <div
      data-theme="light"
      style={{ minHeight: "100vh", display: "flex", flexDirection: isMobile ? "column" : "row", background: "#FFFFFF", colorScheme: "light" }}
    >
      {/* ── Brand panel ── */}
      {!isMobile && (
        <div style={{
          width: "55%", position: "relative", display: "flex", alignItems: "center", justifyContent: "center",
          overflow: "hidden", background: "linear-gradient(160deg, #FFFFFF 0%, #F0F4F7 50%, #DFEAF5 100%)",
          borderRight: "1px solid #DFE8F4",
        }}>
          <div style={{ position: "relative", zIndex: 1, textAlign: "center", maxWidth: 440, padding: "0 48px" }}>
            <Link href="/" style={{ marginBottom: 28, display: "flex", justifyContent: "center", alignItems: "center", gap: 14, textDecoration: "none" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/logo-mark.svg" alt="" style={{ width: 48, height: 48 }} />
              <span style={{ fontFamily: "var(--font-display)", fontSize: 32, fontWeight: 800, color: "var(--text-primary)", letterSpacing: "-0.02em" }}>
                Saviours<span style={{ color: "var(--brand-blue)" }}> AI</span>
              </span>
            </Link>
            <div style={{
              fontFamily: "var(--font-body)", fontSize: 12, fontWeight: 700, letterSpacing: "0.25em",
              color: "var(--brand-blue)", textTransform: "uppercase", marginBottom: 28,
            }}>
              CBSE Class 10 · 2027 Boards
            </div>
            <div style={{
              fontFamily: "Georgia, 'Times New Roman', serif", fontSize: 28, lineHeight: 1.35,
              color: "var(--text-primary)", fontStyle: "italic",
            }}>
              &ldquo;Every great board result starts with one decision.&rdquo;
            </div>
          </div>
        </div>
      )}

      {/* ── Form panel ── */}
      <div style={{
        width: isMobile ? "100%" : "45%", minHeight: "100vh", background: "#FFFFFF",
        display: "flex", flexDirection: "column", justifyContent: "center",
        padding: isMobile ? "40px 24px" : "60px 52px", boxSizing: "border-box",
      }}>
        {isMobile && (
          <Link href="/" style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 10, marginBottom: 36, textDecoration: "none" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/logo-mark.svg" alt="" style={{ width: 36, height: 36 }} />
            <span style={{ fontFamily: "var(--font-display)", fontSize: 24, fontWeight: 800, color: "var(--text-primary)", letterSpacing: "-0.02em" }}>
              Saviours<span style={{ color: "var(--brand-blue)" }}> AI</span>
            </span>
          </Link>
        )}

        <form onSubmit={onSubmit} noValidate style={{ maxWidth: 380, width: "100%", margin: "0 auto" }}>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: 30, fontWeight: 800, letterSpacing: "-0.03em", color: "var(--text-primary)", margin: "0 0 6px" }}>
            {copy.title}
          </h1>
          <p style={{ fontFamily: "var(--font-body)", fontSize: 15, color: "var(--text-secondary)", margin: "0 0 28px" }}>
            {copy.subtitle}
          </p>

          {mode === "signup" && (
            <div style={{ marginBottom: 16 }}>
              <label htmlFor="name" style={label}>Full name</label>
              <input id="name" className="sa-input" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Aarav Sharma" required />
            </div>
          )}

          <div style={{ marginBottom: 16 }}>
            <label htmlFor="email" style={label}>Email</label>
            <input id="email" type="email" className="sa-input" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
          </div>

          <div style={{ marginBottom: 8 }}>
            <label htmlFor="password" style={label}>Password</label>
            <div style={{ position: "relative" }}>
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                className="sa-input"
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === "signup" ? "At least 8 characters" : "Your password"}
                style={{ paddingRight: 64 }}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                style={{
                  position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)",
                  background: "none", border: "none", cursor: "pointer",
                  fontFamily: "var(--font-body)", fontSize: 12, fontWeight: 600, color: "var(--brand-blue)",
                }}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <div role="alert" aria-live="polite" style={{ minHeight: 22, margin: "8px 0 10px", fontFamily: "var(--font-body)", fontSize: 13, color: "var(--status-red, #EF4444)" }}>
            {error}
          </div>

          <button type="submit" className="btn-primary" disabled={loading} style={{ width: "100%", opacity: loading ? 0.7 : 1, cursor: loading ? "wait" : "pointer" }}>
            {loading ? copy.busy : copy.cta}
          </button>

          <p style={{ textAlign: "center", fontFamily: "var(--font-body)", fontSize: 14, color: "var(--text-secondary)", marginTop: 22 }}>
            {copy.switchText}{" "}
            <Link href={copy.switchHref} style={{ color: "var(--brand-blue)", fontWeight: 600, textDecoration: "none" }}>
              {copy.switchLink}
            </Link>
          </p>

          {mode === "signup" && (
            <p style={{ textAlign: "center", fontFamily: "var(--font-body)", fontSize: 12, color: "var(--text-muted)", marginTop: 14, lineHeight: 1.5 }}>
              By creating an account you agree to our{" "}
              <Link href="/policies/terms-and-conditions" style={{ color: "var(--text-secondary)" }}>Terms</Link> and{" "}
              <Link href="/policies/privacy-policy" style={{ color: "var(--text-secondary)" }}>Privacy Policy</Link>.
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
