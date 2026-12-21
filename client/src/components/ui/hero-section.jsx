import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  EyeOff,
  Flame,
  Lock,
  Menu,
  Shield,
  Swords,
  Users,
  X,
} from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

const PRODUCT_ITEMS = [
  {
    title: "Daily Streaks",
    description: "Non-zero tracking with kind recovery prompts.",
    href: "#features",
    icon: Flame,
  },
  {
    title: "Buddy Challenges",
    description: "7, 14, and 30-day peer accountability pools.",
    href: "#features",
    icon: Swords,
  },
  {
    title: "Focus Timer",
    description: "Structured study blocks with quiet reset tools.",
    href: "#features",
    icon: Clock,
  },
  {
    title: "Privacy Shield",
    description: "Instant Escape-key screen camouflage.",
    href: "#privacy",
    icon: EyeOff,
  },
];

const PREVIEW_TABS = [
  { id: "overview", label: "Overview" },
  { id: "challenges", label: "Challenges" },
  { id: "focus", label: "Focus" },
];

const WEEK_DAYS = [
  { day: "Mon", done: true },
  { day: "Tue", done: true },
  { day: "Wed", done: true },
  { day: "Thu", done: true },
  { day: "Fri", done: true },
  { day: "Sat", done: true },
  { day: "Sun", done: true },
];

function ProductPreview() {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <div className="mx-auto mt-16 max-w-5xl px-4 sm:px-6 lg:px-8">
      <div className="relative rounded-2xl border border-border/80 bg-card/90 shadow-[0_24px_80px_-24px_rgba(15,23,42,0.18)] dark:shadow-[0_24px_80px_-24px_rgba(0,0,0,0.65)] backdrop-blur-sm overflow-hidden">
        {/* Window chrome */}
        <div className="flex items-center justify-between border-b border-border/80 bg-muted/40 px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-border" />
            <span className="h-2.5 w-2.5 rounded-full bg-border" />
            <span className="h-2.5 w-2.5 rounded-full bg-border" />
            <span className="ml-3 hidden text-xs font-medium text-muted-foreground sm:inline">
              app.streakmates.io/{activeTab}
            </span>
          </div>

          <div className="flex items-center rounded-lg border border-border/70 bg-background/70 p-0.5">
            {PREVIEW_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={[
                    "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                    isActive
                      ? "bg-foreground text-background shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  ].join(" ")}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Workspace body */}
        <div className="grid grid-cols-1 divide-y divide-border/70 md:grid-cols-12 md:divide-x md:divide-y-0">
          {/* Minimal Sidebar */}
          <aside className="hidden bg-muted/20 p-5 md:col-span-3 md:flex md:flex-col md:justify-between">
            <div className="space-y-5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-foreground text-background">
                  <Shield className="h-3.5 w-3.5" />
                </div>
                <span className="font-display text-sm font-semibold tracking-tight text-foreground">
                  StreakMates
                </span>
              </div>

              <div className="space-y-1 text-xs font-medium">
                {PREVIEW_TABS.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={[
                        "flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left transition-colors",
                        isActive
                          ? "bg-muted text-foreground"
                          : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
                      ].join(" ")}
                    >
                      <span>{tab.label}</span>
                      {isActive && (
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-border/70 bg-background/60 p-3">
              <div className="flex items-center justify-between text-[11px] font-medium text-muted-foreground">
                <span>Discreet Mode</span>
                <span className="text-emerald-600 dark:text-emerald-400">Active</span>
              </div>
              <p className="mt-1 text-[11px] text-muted-foreground">
                Press <kbd className="rounded border border-border bg-muted px-1 py-0.5 text-[10px] font-semibold text-foreground">Esc</kbd> to switch to notes.
              </p>
            </div>
          </aside>

          {/* Main Preview Canvas */}
          <div className="p-5 sm:p-7 md:col-span-9 text-left">
            {activeTab === "overview" && (
              <div className="space-y-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">
                      Monday, Week 4
                    </p>
                    <h3 className="mt-0.5 font-display text-xl font-semibold tracking-tight text-foreground">
                      Good evening, alex_k
                    </h3>
                  </div>
                  <div className="inline-flex w-max items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    <Check className="h-3.5 w-3.5" />
                    Today checked in
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="rounded-xl border border-border/80 bg-background/70 p-4">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Current streak</span>
                      <Flame className="h-3.5 w-3.5 text-muted-foreground" />
                    </div>
                    <div className="mt-2 font-display text-2xl font-semibold tracking-tight text-foreground">
                      24 days
                    </div>
                    <p className="mt-1 text-[11px] text-emerald-600 dark:text-emerald-400">
                      +6 days vs. last month
                    </p>
                  </div>

                  <div className="rounded-xl border border-border/80 bg-background/70 p-4">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Focus logged</span>
                      <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                    </div>
                    <div className="mt-2 font-display text-2xl font-semibold tracking-tight text-foreground">
                      18.5 hrs
                    </div>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      This week · 92% of goal
                    </p>
                  </div>

                  <div className="rounded-xl border border-border/80 bg-background/70 p-4">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Active pools</span>
                      <Users className="h-3.5 w-3.5 text-muted-foreground" />
                    </div>
                    <div className="mt-2 font-display text-2xl font-semibold tracking-tight text-foreground">
                      2 mates
                    </div>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      Both verified today
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-border/80 bg-background/70 p-4 sm:p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-foreground">
                      7-day consistency
                    </span>
                    <span className="text-xs text-muted-foreground">7 / 7 completed</span>
                  </div>
                  <div className="mt-4 grid grid-cols-7 gap-2">
                    {WEEK_DAYS.map((item) => (
                      <div key={item.day} className="space-y-1.5 text-center">
                        <div className="h-8 rounded-lg border border-foreground/10 bg-foreground/[0.08] flex items-center justify-center">
                          <Check className="h-3.5 w-3.5 text-foreground" />
                        </div>
                        <span className="text-[11px] text-muted-foreground">{item.day}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "challenges" && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display text-xl font-semibold tracking-tight text-foreground">
                      Buddy challenges
                    </h3>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Mutual daily verification with virtual point stakes.
                    </p>
                  </div>
                  <span className="rounded-full border border-border px-2.5 py-1 text-xs font-medium text-foreground">
                    2 active
                  </span>
                </div>

                <div className="space-y-3">
                  {[
                    {
                      title: "30-Day Deep Study Block",
                      mate: "with @maya_r",
                      progress: "Day 18 of 30",
                      pct: "60%",
                      status: "Both checked in",
                    },
                    {
                      title: "14-Day Midnight Phone Curfew",
                      mate: "with @devon_t",
                      progress: "Day 11 of 14",
                      pct: "79%",
                      status: "Awaiting peer check",
                    },
                  ].map((item) => (
                    <div
                      key={item.title}
                      className="rounded-xl border border-border/80 bg-background/70 p-4 space-y-3"
                    >
                      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <div className="text-sm font-semibold text-foreground">
                            {item.title}
                          </div>
                          <div className="text-xs text-muted-foreground">{item.mate}</div>
                        </div>
                        <span className="text-xs font-medium text-muted-foreground">
                          {item.status}
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-foreground transition-all duration-300"
                          style={{ width: item.pct }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                        <span>{item.progress}</span>
                        <span>{item.pct}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "focus" && (
              <div className="flex flex-col items-center justify-center py-6 text-center space-y-4">
                <div className="rounded-full border border-border bg-muted/50 px-3 py-1 text-xs font-medium text-muted-foreground">
                  Deep Work Session
                </div>
                <div className="font-display text-5xl sm:text-6xl font-semibold tracking-tight tabular-nums text-foreground">
                  42:18
                </div>
                <p className="max-w-sm text-xs text-muted-foreground leading-relaxed">
                  Uninterrupted study timer paired with 4-7-8 reset breathing whenever restlessness shows up.
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <span className="rounded-full bg-foreground px-4 py-1.5 text-xs font-medium text-background">
                    Session active
                  </span>
                  <span className="rounded-full border border-border px-4 py-1.5 text-xs font-medium text-foreground">
                    4-7-8 Reset
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function HeroSection() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [productOpen, setProductOpen] = useState(false);
  const menuRef = useRef(null);
  const openBtnRef = useRef(null);

  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setProductOpen(false);
      }
    }
    function onClickOutside(e) {
      if (!menuRef.current) return;
      if (menuRef.current.contains(e.target)) return;
      if (openBtnRef.current && openBtnRef.current.contains(e.target)) return;
      setMenuOpen(false);
    }

    if (menuOpen) {
      document.addEventListener("keydown", onKey);
      document.addEventListener("click", onClickOutside);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClickOutside);
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <section className="relative w-full overflow-hidden border-b border-border/60 bg-background pb-20 sm:pb-28">
      {/* Subtle architectural grid backdrop with radial fade */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--border)/0.45)_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--border)/0.45)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_75%_55%_at_50%_0%,#000_55%,transparent_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-gradient-to-b from-muted/50 via-transparent to-transparent"
      />

      {/* Navigation */}
      <header className="relative z-40">
        <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8 md:h-20">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-foreground text-background shadow-sm">
              <Shield className="h-4 w-4" />
            </div>
            <span className="font-display text-base font-semibold tracking-tight text-foreground">
              StreakMates
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden items-center gap-7 text-sm font-medium text-muted-foreground md:flex">
            <a href="#features" className="transition-colors hover:text-foreground">
              Features
            </a>

            <div
              className="relative"
              onMouseEnter={() => setProductOpen(true)}
              onMouseLeave={() => setProductOpen(false)}
            >
              <button
                type="button"
                onClick={() => setProductOpen((prev) => !prev)}
                className="flex items-center gap-1 py-2 transition-colors hover:text-foreground"
                aria-expanded={productOpen}
              >
                <span>Product</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${
                    productOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              <div
                className={[
                  "absolute left-1/2 top-full w-72 -translate-x-1/2 pt-2 transition-all duration-200",
                  productOpen
                    ? "pointer-events-auto translate-y-0 opacity-100"
                    : "pointer-events-none -translate-y-1 opacity-0",
                ].join(" ")}
              >
                <div className="rounded-xl border border-border bg-popover p-2 shadow-xl shadow-black/5 dark:shadow-black/40">
                  {PRODUCT_ITEMS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <a
                        key={item.title}
                        href={item.href}
                        onClick={() => setProductOpen(false)}
                        className="flex items-start gap-3 rounded-lg p-2.5 transition-colors hover:bg-muted/70"
                      >
                        <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border bg-background text-foreground">
                          <Icon className="h-3.5 w-3.5" />
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-foreground">
                            {item.title}
                          </div>
                          <div className="mt-0.5 text-[11px] leading-snug text-muted-foreground">
                            {item.description}
                          </div>
                        </div>
                      </a>
                    );
                  })}
                </div>
              </div>
            </div>

            <a href="#how-it-works" className="transition-colors hover:text-foreground">
              How it works
            </a>
            <a href="#privacy" className="transition-colors hover:text-foreground">
              Privacy
            </a>
          </div>

          {/* Desktop Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <Link
              to="/login"
              className="hidden rounded-full px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground md:inline-flex"
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className="hidden rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background transition-opacity hover:opacity-90 md:inline-flex"
            >
              Get started
            </Link>

            <button
              ref={openBtnRef}
              type="button"
              onClick={() => setMenuOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-muted md:hidden"
              aria-label="Open menu"
              aria-expanded={menuOpen}
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </nav>

        {/* Mobile Drawer Overlay */}
        <div
          id="menu"
          ref={menuRef}
          aria-hidden={!menuOpen}
          className={[
            "fixed inset-0 z-50 flex flex-col justify-between bg-background/95 p-6 backdrop-blur-md transition-all duration-200 md:hidden",
            menuOpen
              ? "pointer-events-auto opacity-100"
              : "pointer-events-none opacity-0",
          ].join(" ")}
        >
          <div className="flex items-center justify-between">
            <Link
              to="/"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2.5"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-foreground text-background">
                <Shield className="h-4 w-4" />
              </div>
              <span className="font-display text-base font-semibold tracking-tight text-foreground">
                StreakMates
              </span>
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-foreground"
              aria-label="Close menu"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-col gap-5 text-2xl font-display font-semibold tracking-tight text-foreground">
            <a href="#features" onClick={() => setMenuOpen(false)}>
              Features
            </a>
            <a href="#how-it-works" onClick={() => setMenuOpen(false)}>
              How it works
            </a>
            <a href="#privacy" onClick={() => setMenuOpen(false)}>
              Privacy
            </a>
          </div>

          <div className="flex flex-col gap-3">
            <Link
              to="/register"
              onClick={() => setMenuOpen(false)}
              className="inline-flex w-full items-center justify-center rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background"
            >
              Get started free
            </Link>
            <Link
              to="/login"
              onClick={() => setMenuOpen(false)}
              className="inline-flex w-full items-center justify-center rounded-full border border-border bg-card px-6 py-3 text-sm font-medium text-foreground"
            >
              Sign in
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Content */}
      <div className="relative z-10 mx-auto max-w-4xl px-4 pt-14 text-center sm:px-6 sm:pt-20 lg:pt-24">
        <a
          href="#how-it-works"
          className="inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-3.5 py-1.5 text-xs font-medium text-muted-foreground shadow-sm backdrop-blur-sm transition-colors hover:border-foreground/25 hover:text-foreground"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          <span>Built for confidential campus accountability</span>
          <span className="h-3.5 w-px bg-border" />
          <span className="inline-flex items-center gap-1 text-foreground">
            How it works
            <ArrowRight className="h-3 w-3" />
          </span>
        </a>

        <h1 className="mx-auto mt-7 max-w-3xl font-display text-4xl font-semibold leading-[1.08] tracking-[-0.035em] text-foreground sm:text-6xl lg:text-[68px]">
          Build focus that lasts{" "}
          <span className="text-muted-foreground">
            with people who show up.
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          The private accountability platform for students. Track daily habits,
          protect deep study hours, and run friendly streak challenges with
          peers you trust.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            to="/register"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background shadow-sm transition-opacity hover:opacity-90 sm:w-auto"
          >
            <span>Get started free</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/login"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-border bg-card/80 px-6 py-3 text-sm font-medium text-foreground backdrop-blur-sm transition-colors hover:bg-muted/70 sm:w-auto"
          >
            <span>Sign in</span>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </Link>
        </div>

        {/* Minimal Trust Strip */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Lock className="h-3.5 w-3.5" />
            Encrypted at rest
          </span>
          <span className="inline-flex items-center gap-1.5">
            <EyeOff className="h-3.5 w-3.5" />
            Quick-hide camouflage
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5" />
            18+ adult students
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Check className="h-3.5 w-3.5" />
            Zero ads
          </span>
        </div>
      </div>

      {/* Interactive SaaS Workspace Preview */}
      <ProductPreview />
    </section>
  );
}
