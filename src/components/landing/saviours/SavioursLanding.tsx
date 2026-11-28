"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "@/components/providers/theme-provider";
import { useScrollReveal } from "../useScrollReveal";
import "./saviours-landing.css";
import { EBOOK_BUNDLE_FEATURES, EBOOK_BUNDLE_VALUE } from "@/lib/ebook-access";
import { EBOOK_SUBJECTS } from "@/data/ebooks-config";

/* ============================================================
   SAVIOURS AI · CBSE — public landing page
   Layout mirrors saviours.pro; colours come from the CBSE
   design tokens (--brand-blue / --brand-green / --bg-*).
   ============================================================ */

const LOGO = "/brand/logo-mark.svg";
const INSTAGRAM = "https://www.instagram.com/savioursai";

/* ---------------------------------------------------------------- Nav */

function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav className={`sv-nav ${scrolled ? "is-scrolled" : ""}`}>
      <div className="sv-nav-inner">
        <a href="#top" aria-label="Saviours AI home" style={{ display: "inline-flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
          <img src={LOGO} alt="" width={26} height={26} />
          <span className="sv-wordmark">SAVIOURS</span>
        </a>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button
            onClick={(e) => toggleTheme(e)}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="sv-icon-btn"
          >
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          {/* Signed-in visitors who click these are sent to /dashboard by the middleware. */}
          <Link href="/login" className="sv-nav-link">Sign In</Link>
          <Link href="/signup" className="sv-btn sv-btn-primary sv-btn-sm">Start Free</Link>
        </div>
      </div>
    </nav>
  );
}

/* --------------------------------------------------------------- Hero */

const HERO_LINE = "Every great board result starts with one decision.";

function Hero() {
  const words = HERO_LINE.split(" ");
  return (
    <section id="top" className="sv-hero">
      <div className="sv-hero-glow" aria-hidden />
      <div className="sv-hero-grid" aria-hidden />

      <div className="sv-hero-inner">
        <div className="sv-hero-eyebrow sv-fade" style={{ animationDelay: "0.05s" }}>
          <img src={LOGO} alt="" width={22} height={22} />
          <span className="sv-rule" />
          <span>SAVIOURS AI · CBSE PREP, REIMAGINED</span>
        </div>

        <h1 className="sv-hero-title sv-fade" style={{ animationDelay: "0.15s" }}>
          <span className="sv-serif sv-hero-serif">Saviours</span>{" "}
          <span className="sv-hero-ai">AI</span>
        </h1>

        <p className="sv-hero-line" aria-label={HERO_LINE}>
          {words.map((w, i) => (
            <span key={i} className="sv-word" style={{ animationDelay: `${0.45 + i * 0.09}s` }} aria-hidden>
              {w}
            </span>
          ))}
        </p>

        <div className="sv-chips sv-fade" style={{ animationDelay: "1.2s" }}>
          {[
            ["BUILT FOR", "CBSE Class X"],
            ["TARGET", "2027 Boards"],
            ["TOOLS", "Nine, end to end"],
          ].map(([k, v]) => (
            <div key={k} className="sv-chip">
              <span className="sv-chip-k">{k}</span>
              <span className="sv-chip-v">{v}</span>
            </div>
          ))}
        </div>

        <div className="sv-hero-ctas sv-fade" style={{ animationDelay: "1.35s" }}>
          <Link href="/signup" className="sv-btn sv-btn-primary">Start Free →</Link>
          <a href="#features" className="sv-btn sv-btn-ghost">See what&apos;s inside ↓</a>
        </div>

        <div className="sv-scroll-line" aria-hidden />
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ Toolkit */

type Tier = "CORE" | "FREE" | "PAID";
interface Tool {
  glyph: string;
  tier: Tier;
  name: string;
  meta: string;
  desc: string;
  tags: string[];
  href: string;
  wide?: boolean;
}

const TOOLS: Tool[] = [
  { glyph: "◆", tier: "CORE", name: "Sidekick E-books", meta: `${EBOOK_SUBJECTS.length} books`, desc: "Exam-focused CBSE companions for every subject, read right inside the platform. Preview any book free.", tags: ["Ebooks", "Revision"], href: "/dashboard/ebooks", wide: true },
  { glyph: "◎", tier: "FREE", name: "Smart Planner", meta: "Daily", desc: "Maps your remaining syllabus against your exam date and builds a real daily schedule, not just a list.", tags: ["Planning"], href: "/dashboard/planner" },
  { glyph: "◉", tier: "FREE", name: "Focus Mode", meta: "Pomodoro", desc: "A distraction-free environment with a session tracker, so you see how long you actually studied.", tags: ["Focus"], href: "/dashboard/focus" },
  { glyph: "▣", tier: "FREE", name: "Competency Test", meta: "PYQ-based", desc: "Timed competency-based tests built from previous year questions that simulate real board exam pressure.", tags: ["PYQ", "Timed"], href: "/dashboard/precision-practice", wide: true },
  { glyph: "∑", tier: "FREE", name: "Numerical Mastery", meta: "Step-by-step", desc: "Science numericals with formulas and worked solutions, chapter by chapter.", tags: ["Science"], href: "/dashboard/numerical-mastery" },
  { glyph: "◷", tier: "PAID", name: "ChronoScroll", meta: "Rapid", desc: "A revision card stack for History: concepts, key dates and events, in order.", tags: ["History"], href: "/dashboard/chronoscroll" },
  { glyph: "⚔", tier: "PAID", name: "Date Battle Arena", meta: "Timed", desc: "A fast history-date game with streaks, so key dates actually stick.", tags: ["History", "Game"], href: "/dashboard/date-battle" },
  { glyph: "◫", tier: "PAID", name: "Customise Test", meta: "Any chapter", desc: "Build a test from specific chapters. Drill exactly where you're weak.", tags: ["Custom"], href: "/dashboard/tests" },
  { glyph: "▤", tier: "FREE", name: "Cheat Sheets", meta: "Printable PDFs", desc: "Every formula, reaction and definition for Maths, Physics, Chemistry and Biology. Download and revise the night before.", tags: ["Free", "Download"], href: "/dashboard/cheat-sheets" },
  { glyph: "◍", tier: "FREE", name: "Monthly Mission", meta: "12 months", desc: "Structured study broken into monthly goals, with syllabus coverage you can track.", tags: ["Roadmap"], href: "/dashboard" },
];

function Toolkit() {
  const ref = useScrollReveal<HTMLElement>(".sv-reveal", { stagger: 0.06 });
  return (
    <section id="features" ref={ref} className="sv-section">
      <div className="sv-container">
        <div className="sv-eyebrow sv-reveal">THE TOOLKIT</div>
        <h2 className="sv-h2 sv-reveal">
          Every tool a student <span className="sv-accent">needs.</span>
        </h2>
        <p className="sv-sub sv-serif sv-reveal">Every great board result starts with one decision.</p>

        <div className="sv-tools">
          {TOOLS.map((t, i) => (
            <Link key={t.name} href={t.href} className={`sv-tool sv-reveal ${t.wide ? "is-wide" : ""}`}>
              <div className="sv-tool-top">
                <span className="sv-tool-glyph">{t.glyph}</span>
                <span className={`sv-badge sv-badge-${t.tier.toLowerCase()}`}>{t.tier}</span>
              </div>
              <h3 className="sv-tool-name">
                {t.name} <span className="sv-tool-meta">{t.meta}</span>
              </h3>
              <p className="sv-tool-desc">{t.desc}</p>
              <div className="sv-tool-foot">
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {t.tags.map((tag) => (
                    <span key={tag} className="sv-tag">#{tag}</span>
                  ))}
                </div>
                <span className="sv-tool-explore">Explore →</span>
              </div>
              <span className="sv-tool-num">{String(i + 1).padStart(2, "0")}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------- Try it */

function TryIt() {
  const ref = useScrollReveal<HTMLElement>(".sv-reveal");
  return (
    <section ref={ref} className="sv-section sv-try">
      <div className="sv-pill sv-pill-a" aria-hidden />
      <div className="sv-pill sv-pill-b" aria-hidden />
      <div className="sv-container sv-try-grid">
        <div>
          <div className="sv-eyebrow sv-reveal">TRY IT LIVE NOW</div>
          <h2 className="sv-h2 sv-reveal">
            Don&apos;t just <span className="sv-accent">read about it.</span>
            <br />
            Use it.
          </h2>
          <p className="sv-sub sv-reveal" style={{ fontStyle: "normal", maxWidth: 440 }}>
            Create a free account in seconds and open the real dashboard. No card, no payment, no setup.
          </p>
        </div>

        <div className="sv-try-card sv-reveal">
          <div className="sv-eyebrow" style={{ fontSize: 10 }}>FREE PLAN</div>
          <h3 className="sv-try-title">Start with the free plan</h3>
          <div className="sv-try-price">₹0 forever</div>
          <ul className="sv-list">
            <li>Smart Planner, Monthly Mission and Focus Mode</li>
            <li>Free previews of every Sidekick e-book</li>
            <li>Downloadable cheat sheets for Maths and Science</li>
            <li>No card or payment required</li>
          </ul>
          <Link href="/signup" className="sv-btn sv-btn-primary sv-btn-block">Start Free →</Link>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------- Subject marquee */

const SUBJECTS: [string, string][] = [
  ["Mathematics", "#2D81F7"],
  ["Science", "#08BD80"],
  ["Social Science", "#F59E0B"],
  ["English", "#8B5CF6"],
  ["Hindi", "#EF4444"],
  ["Information Technology", "#0EA5E9"],
  ["Artificial Intelligence", "#F97316"],
];

function SubjectMarquee() {
  const row = [...SUBJECTS, ...SUBJECTS];
  return (
    <div className="sv-marquee" aria-label="Subjects covered">
      <div className="sv-marquee-track">
        {row.map(([s, c], i) => (
          <span key={i} className="sv-marquee-item">
            <span style={{ color: c }}>{s}</span>
            <span className="sv-marquee-dot">·</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/* ----------------------------------------------------------- Product */

function Product() {
  const ref = useScrollReveal<HTMLElement>(".sv-reveal");
  const nav = ["Dashboard", "Smart Planner", "Sidekick E-books", "Competency Test", "Focus Mode"];
  return (
    <section ref={ref} className="sv-section">
      <div className="sv-container">
        <div className="sv-eyebrow sv-reveal">THE PRODUCT</div>
        <h2 className="sv-h2 sv-reveal">
          See it in <span className="sv-accent">action.</span>
        </h2>
        <p className="sv-sub sv-serif sv-reveal">This is the real dashboard. No mockups, no &ldquo;coming soon.&rdquo;</p>

        <div className="sv-browser sv-reveal">
          <div className="sv-browser-bar">
            <span className="sv-dot" style={{ background: "#FF5F57" }} />
            <span className="sv-dot" style={{ background: "#FEBC2E" }} />
            <span className="sv-dot" style={{ background: "#28C840" }} />
            <span className="sv-url">cbse.saviours.pro/dashboard</span>
          </div>
          <div className="sv-browser-body">
            <aside className="sv-mock-side">
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 18 }}>
                <img src={LOGO} alt="" width={18} height={18} />
                <span className="sv-wordmark" style={{ fontSize: 10 }}>SAVIOURS</span>
              </div>
              {nav.map((n, i) => (
                <div key={n} className={`sv-mock-nav ${i === 0 ? "is-active" : ""}`}>{n}</div>
              ))}
            </aside>
            <div className="sv-mock-main">
              <div className="sv-serif" style={{ color: "var(--text-muted)", fontSize: 14 }}>Burning the midnight oil</div>
              <div className="sv-mock-greet">Good evening, Aarav</div>
              <div className="sv-mock-stats">
                {[
                  ["12 days", "Streak"],
                  ["47", "Plans done"],
                  ["31.5", "Focus hrs"],
                ].map(([v, k]) => (
                  <div key={k} className="sv-mock-stat">
                    <div className="sv-mock-stat-v">{v}</div>
                    <div className="sv-mock-stat-k">{k}</div>
                  </div>
                ))}
              </div>
              <div className="sv-mock-stats">
                {[
                  ["◆", "Sidekick E-books"],
                  ["◎", "Smart Planner"],
                  ["▣", "Competency Test"],
                ].map(([g, k]) => (
                  <div key={k} className="sv-mock-stat">
                    <span className="sv-tool-glyph" style={{ width: 30, height: 30, fontSize: 13 }}>{g}</span>
                    <div className="sv-mock-stat-k" style={{ marginTop: 12, color: "var(--text-primary)", fontWeight: 600 }}>{k}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------- Receipts */

interface Review { name: string; meta: string; body: string; tag: string; color: string }

const REVIEWS: Review[] = [
  { name: "Aarav S.", meta: "Class X · 92%", body: "It helped me score 85 and above in every subject.", tag: "Allsubjects", color: "#2D81F7" },
  { name: "Diya M.", meta: "Class X · 88%", body: "I wasn't prepared and boards were coming. This AI made me productive and I didn't waste a single day.", tag: "SmartPlanner", color: "#08BD80" },
  { name: "Kabir R.", meta: "Class X · 90%", body: "Date Battle made History dates stick. I stopped mixing them up in tests.", tag: "DateBattle", color: "#F97316" },
  { name: "Ananya P.", meta: "Class X · 95%", body: "Helped me ace all my competency-based questions and MCQs. That section used to scare me.", tag: "CompetencyTest", color: "#0EA5E9" },
  { name: "Vivaan T.", meta: "Class X · 87%", body: "The Sidekick e-books were all I needed for last-week revision. Short, sharp and exam-focused.", tag: "SidekickEbooks", color: "#2D81F7" },
  { name: "Sara K.", meta: "Class X · 91%", body: "The best part is the affordable price with so many features. The only platform that thought about what students actually need.", tag: "Wholeplatform", color: "#8B5CF6" },
];

function ReviewCard({ r }: { r: Review }) {
  return (
    <div className="sv-review">
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span className="sv-avatar" style={{ color: r.color, background: `${r.color}1A`, borderColor: `${r.color}40` }}>{r.name[0]}</span>
        <div>
          <div className="sv-review-name">{r.name}</div>
          <div className="sv-review-meta">{r.meta}</div>
        </div>
      </div>
      <p className="sv-review-body">{r.body}</p>
      <span className="sv-tag" style={{ color: r.color, borderColor: `${r.color}40`, background: `${r.color}0F` }}>#{r.tag}</span>
    </div>
  );
}

function Receipts() {
  const ref = useScrollReveal<HTMLElement>(".sv-reveal");
  const cols = [0, 1, 2, 3].map((c) => {
    const rotated = [...REVIEWS.slice(c * 2 % REVIEWS.length), ...REVIEWS.slice(0, c * 2 % REVIEWS.length)];
    return [...rotated, ...rotated];
  });
  return (
    <section ref={ref} className="sv-section">
      <div className="sv-container">
        <div className="sv-eyebrow sv-reveal">THE RECEIPTS</div>
        <h2 className="sv-h2 sv-reveal">
          What students <span className="sv-accent">actually</span> said.
        </h2>
      </div>
      <div className="sv-reviews">
        {cols.map((col, ci) => (
          <div key={ci} className={`sv-review-col ${ci % 2 ? "is-reverse" : ""} ${ci > 1 ? "hide-sm" : ""}`}>
            <div className="sv-review-track" style={{ animationDuration: `${38 + ci * 6}s` }}>
              {col.map((r, i) => <ReviewCard key={i} r={r} />)}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------- Plans */

interface Plan { tag: string; price: string; period: string; features: string[]; cta: string; featured?: boolean; badge?: string }

const PLANS: Plan[] = [
  {
    tag: "FREE", price: "₹0", period: "forever", cta: "Start Free →",
    features: ["Dashboard", "Smart Planner", "Monthly Mission", "Study Flow", "Competency Practice", "Focus Mode", "Numerical Mastery", "Free e-book previews"],
  },
  {
    tag: "PRO", price: "₹99", period: "one-time", cta: "Get Pro →",
    features: ["Everything in Free", "Customise Test", "ChronoScroll", "Date Battle Arena", "Access until boards end"],
  },
  {
    tag: "SIDEKICK BUNDLE", price: "₹299", period: "one-time", cta: "Get the Bundle →", featured: true, badge: "BEST VALUE",
    features: [...EBOOK_BUNDLE_FEATURES, `₹${EBOOK_BUNDLE_VALUE} if bought separately`],
  },
];

function Plans() {
  const ref = useScrollReveal<HTMLElement>(".sv-reveal", { stagger: 0.1 });
  return (
    <section id="pricing" ref={ref} className="sv-section">
      <div className="sv-container">
        <div className="sv-eyebrow sv-reveal">THE PLANS</div>
        <h2 className="sv-h2 sv-reveal">
          Proven. <span className="sv-accent">Affordable.</span>
        </h2>
        <p className="sv-sub sv-serif sv-reveal">Start free. Upgrade when you&apos;re ready to go all in.</p>

        <div className="sv-plans">
          {PLANS.map((p) => (
            <div key={p.tag} className={`sv-plan sv-reveal ${p.featured ? "is-featured" : ""}`}>
              {p.badge && <span className="sv-plan-badge">{p.badge}</span>}
              <div className="sv-eyebrow" style={{ fontSize: 10 }}>{p.tag}</div>
              <div className="sv-plan-price">{p.price}</div>
              <div className="sv-plan-period">{p.period}</div>
              <ul className="sv-list" style={{ flex: 1 }}>
                {p.features.map((f) => <li key={f}>{f}</li>)}
              </ul>
              <Link href="/signup" className={`sv-btn sv-btn-block ${p.featured ? "sv-btn-solid" : "sv-btn-primary"}`}>{p.cta}</Link>
            </div>
          ))}
        </div>
        <p className="sv-fineprint sv-reveal">Secure payment via Razorpay. One-time payment, no subscriptions.</p>
      </div>
    </section>
  );
}

/* --------------------------------------------------------- Final CTA */

function FinalCTA() {
  const ref = useScrollReveal<HTMLElement>(".sv-reveal");
  return (
    <section ref={ref} className="sv-final">
      <h2 className="sv-serif sv-final-title sv-reveal">Boards don&apos;t wait. Neither should your prep.</h2>
      <div className="sv-reveal">
        <Link href="/signup" className="sv-btn sv-btn-primary">Start Free →</Link>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ Footer */

function Footer() {
  const policies: [string, string][] = [
    ["Privacy Policy", "/policies/privacy-policy"],
    ["Terms & Conditions", "/policies/terms-and-conditions"],
    ["Refund Policy", "/policies/refund-policy"],
    ["Delivery Policy", "/policies/delivery-policy"],
    ["Contact Us", "/policies/contact-us"],
  ];
  return (
    <footer className="sv-footer">
      <div className="sv-container">
        <div className="sv-footer-top">
          <div style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
            <img src={LOGO} alt="" width={22} height={22} />
            <span className="sv-wordmark">SAVIOURS AI</span>
          </div>
          <div style={{ display: "flex", gap: 22, flexWrap: "wrap" }}>
            <Link href="/login" className="sv-foot-link">Sign In</Link>
            <Link href="/signup" className="sv-foot-link">Start Free</Link>
            <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className="sv-foot-link">Instagram</a>
          </div>
        </div>
        <div className="sv-footer-bottom">
          <div style={{ display: "flex", gap: 22, flexWrap: "wrap" }}>
            {policies.map(([l, h]) => <Link key={h} href={h} className="sv-foot-link">{l}</Link>)}
          </div>
          <span className="sv-foot-link" style={{ cursor: "default" }}>Saviours AI · {new Date().getFullYear()}</span>
        </div>
      </div>
    </footer>
  );
}

/* -------------------------------------------------------------- Page */

export default function SavioursLanding() {
  return (
    <main className="landing-shell sv-root">
      <Nav />
      <Hero />
      <Toolkit />
      <TryIt />
      <SubjectMarquee />
      <Product />
      <Receipts />
      <SubjectMarquee />
      <Plans />
      <FinalCTA />
      <Footer />
    </main>
  );
}

