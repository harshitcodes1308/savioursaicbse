import type { Metadata } from "next";
import LandingPage from "./LandingPage";

const TITLE = "Saviours AI — Your AI-powered academic OS for CBSE Class 10";
const DESCRIPTION =
  "Saviours AI is the AI study platform for CBSE Class 10 board prep: AI doubt solver, smart planner, PYQ competency tests and more. Start free.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "saviours ai",
    "saviours ai cbse",
    "cbse class 10",
    "cbse board prep",
    "best ai for cbse",
    "ai tool for cbse",
    "cbse doubt solver",
  ],
  alternates: { canonical: "https://cbse.saviours.pro" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://cbse.saviours.pro",
    siteName: "Saviours AI",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

/**
 * Public landing page at `/`.
 *
 * The middleware redirects authenticated users away before this renders:
 *   - onboarded   → /dashboard
 *   - mid-onboard → /onboarding
 * So this only ever reaches logged-out visitors.
 */
export default function HomePage() {
  return <LandingPage />;
}
