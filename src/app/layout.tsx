import {ClerkProvider} from "@clerk/nextjs";
import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { TRPCProvider } from "@/lib/trpc/client";
import { ConsoleWelcome } from "@/components/ConsoleWelcome";
import { ThemeProvider } from "@/components/theme-provider";

export const metadata: Metadata = {
  metadataBase: new URL("https://cbse.saviours.pro"),
  title: {
    template: "%s | Saviours AI · CBSE",
    default: "Saviours AI — Your AI-powered academic OS for CBSE Class 10",
  },
  description: "Saviours AI is the AI study platform for CBSE Class 10 board prep: AI doubt solver, smart planner, PYQ tests and more.",
  keywords: ["saviours ai", "saviours ai cbse", "cbse class 10", "cbse board prep", "ai tool for cbse"],
  icons: { icon: "/brand/logo-mark.svg" },
};

// CRITICAL: Viewport configuration for mobile responsiveness
export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased" style={{ background: 'var(--bg-base)', color: 'var(--text-primary)' }}>
        <ClerkProvider>
          <ThemeProvider
          attribute="data-theme"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
          >
          <ConsoleWelcome />
          <TRPCProvider>
          {children}
          </TRPCProvider>
          <Analytics />
          </ThemeProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}