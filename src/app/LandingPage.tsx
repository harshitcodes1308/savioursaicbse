"use client";

import "./landing.css";
import { ThemeProvider } from "@/components/providers/theme-provider";
import SmoothScrollProvider from "@/components/landing/SmoothScrollProvider";
import SavioursLanding from "@/components/landing/saviours/SavioursLanding";

export default function LandingPage() {
  return (
    <ThemeProvider>
      <SmoothScrollProvider>
        <SavioursLanding />
      </SmoothScrollProvider>
    </ThemeProvider>
  );
}
