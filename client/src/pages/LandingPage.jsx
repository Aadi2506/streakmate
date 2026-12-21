import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  BookOpen,
  Check,
  Clock,
  EyeOff,
  Flame,
  Lock,
  Shield,
  Swords,
  Target,
  Users,
} from "lucide-react";
import { apiClient } from "@/lib/apiClient";
import HeroSection from "@/components/ui/hero-section";

const STEPS = [
  {
    number: "01",
    title: "Set your daily focus goal",
    description:
      "Define manageable academic blocks and daily habit commitments. Keep benchmarks realistic so consistency compounds.",
    note: "Custom target windows",
    icon: Target,
  },
  {
    number: "02",
    title: "Log check-ins without guilt",
    description:
      "Stack streak milestones one day at a time. If you slip, supportive recovery prompts keep your momentum intact.",
    note: "Non-zero streak mindset",
    icon: Flame,
  },
  {
    number: "03",
    title: "Run buddy challenges",
    description:
      "Invite trusted peers for 7, 14, or 30-day pools. Stake virtual points with mutual verification — zero real money.",
    note: "Mutual daily verification",
    icon: Swords,
  },
];

const FEATURES = [
  {
    title: "1-on-1 Friendly Challenges",
    description:
      "Pair up with a friend for structured focus streaks. Virtual point stakes keep accountability lighthearted and effective.",
    icon: Swords,
  },
  {
    title: "10-Minute Focus Reset",
    description:
      "When distractions surge late at night, launch guided 4-7-8 breathing, physical reset prompts, or a quiet buddy ping.",
    icon: Activity,
  },
  {
    title: "Quick-Hide Camouflage",
    description:
      "Studying in a shared dorm or campus library? Press Escape to swap the screen immediately to realistic lecture notes.",
    icon: EyeOff,
  },
  {
    title: "Study Pomodoro Timer",
    description:
      "Protect deep work sessions with structured focus intervals, quiet breaks, and logged weekly hours.",
    icon: Clock,
  },
  {
    title: "Evidence-Based Science",
    description:
      "Short, readable guides on dopamine regulation, habit loops, and practical behavioral strategies for students.",
    icon: BookOpen,
  },
  {
    title: "Discreet Circles",
    description:
      "Use a pseudonymous handle and avatar. Share encouragement with peers without exposing personal details.",
    icon: Users,
  },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    let isMounted = true;
    async function checkExistingSession() {
      try {
        const data = await apiClient.get("/api/auth/me");
        const currentUser = data?.user?.user || data?.user || data;
        if (isMounted && currentUser?.id) {
          navigate("/dashboard", { replace: true });
          return;
        }
      } catch {
        // Not logged in, stay on landing page
      } finally {
        if (isMounted) {
          setCheckingAuth(false);
        }
      }
    }
    checkExistingSession();
    return () => {
      isMounted = false;
    };
  }, [navigate]);

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-muted-foreground">
        <div className="flex items-center gap-2.5 text-xs font-medium">
          <span className="inline-block h-2 w-2 rounded-full bg-foreground/70 animate-pulse" />
          <span>Loading workspace...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-foreground/15 selection:text-foreground">
      <HeroSection />

      <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Key Metrics Strip */}
        <section className="border-b border-border/60 py-14 sm:py-16">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-3 sm:divide-x sm:divide-border/70">
            <div className="text-center sm:px-6">
              <div className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                14 days
              </div>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Average streak growth per cycle
              </p>
            </div>
            <div className="text-center sm:px-6">
              <div className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                100% private
              </div>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Pseudonymous handles &amp; avatars
              </p>
            </div>
            <div className="text-center sm:px-6">
              <div className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                Zero ads
              </div>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Virtual stakes, no real money involved
              </p>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="scroll-mt-20 py-20 sm:py-24">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              How it works
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              A calm three-step rhythm built for consistency.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Designed around behavioral psychology to keep daily student habits
              manageable, encouraging, and sustainable.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
            {STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.number}
                  className="flex flex-col justify-between rounded-2xl border border-border/80 bg-card/70 p-6 transition-colors hover:border-foreground/20"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-background text-foreground">
                        <Icon className="h-4 w-4" />
                      </div>
                      <span className="font-display text-xs font-semibold tracking-wider text-muted-foreground">
                        {step.number}
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-lg font-semibold tracking-tight text-foreground">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {step.description}
                    </p>
                  </div>
                  <div className="mt-6 flex items-center gap-2 border-t border-border/60 pt-4 text-xs font-medium text-foreground">
                    <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>{step.note}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Features */}
        <section
          id="features"
          className="scroll-mt-20 border-t border-border/60 py-20 sm:py-24"
        >
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Platform
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Everything you need to protect your focus.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Purpose-built tools for deep study hours, impulse resets, and
              dependable peer accountability.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-border/80 bg-border/80 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="bg-card p-6 transition-colors hover:bg-muted/40 sm:p-7"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-foreground">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="mt-4 font-display text-base font-semibold tracking-tight text-foreground">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Privacy & Discretion */}
        <section
          id="privacy"
          className="scroll-mt-20 border-t border-border/60 py-20 sm:py-24"
        >
          <div className="grid grid-cols-1 items-center gap-10 rounded-2xl border border-border/80 bg-card/60 p-8 sm:p-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                <Lock className="h-3.5 w-3.5" />
                <span>Privacy first</span>
              </div>
              <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                Built to be used anywhere, without second thoughts.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                Your identity stays pseudonymous, your logs stay encrypted, and
                a single tap of the Escape key replaces the entire interface
                with clean lecture notes.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:justify-end">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background transition-opacity hover:opacity-90"
              >
                <span>Create free account</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center rounded-full border border-border bg-background px-6 py-3 text-sm font-medium text-foreground transition-colors hover:bg-muted/70"
              >
                Sign in
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/60 bg-background py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-muted-foreground sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 font-display font-semibold text-foreground">
            <Shield className="h-3.5 w-3.5" />
            <span>StreakMates</span>
          </div>
          <p className="text-center sm:text-right">
            Encrypted at rest · 18+ adults only · Confidential peer accountability
          </p>
        </div>
      </footer>
    </div>
  );
}
