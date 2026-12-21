import React from "react";
import {
  Activity,
  BookOpen,
  CalendarCheck,
  Clock,
  Coins,
  EyeOff,
  Flame,
  Lock,
  Settings,
  Shield,
  ShoppingBag,
  Swords,
  Users,
} from "lucide-react";
import { ProfileDropdown } from "./ProfileDropdown";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { getStreakLevel } from "@/lib/streakLevels";

export const Header = ({
  user,
  streak,
  activeTab,
  setActiveTab,
  onTriggerPanic,
  onLockPin,
  onOpenCheckIn,
  onOpenSOS,
  onLogout,
  isLoading,
}) => {
  const streakCount = streak?.currentStreak ?? 0;
  const bestStreak = streak?.bestStreak ?? 0;
  const streakLevel = getStreakLevel(streakCount);

  const navTabs = [
    { id: "dashboard", label: "Overview", icon: Flame },
    { id: "challenge", label: "Challenges", icon: Swords },
    { id: "sos", label: "Focus Reset", icon: Activity },
    { id: "friends", label: "Friends", icon: Users },
    { id: "focus", label: "Study Timer", icon: Clock },
    { id: "education", label: "Guides", icon: BookOpen },
    { id: "store", label: "Store", icon: ShoppingBag },
    { id: "settings", label: "Privacy", icon: Settings },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-md transition-colors">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Top Bar */}
        <div className="flex h-16 items-center justify-between gap-3">
          {/* Brand */}
          <button
            type="button"
            onClick={() => setActiveTab("dashboard")}
            className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-foreground text-background shadow-sm">
              <Shield className="h-4 w-4" />
            </div>
            <span className="font-display text-base font-semibold tracking-tight text-foreground">
              StreakMates
            </span>
          </button>

          {/* Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Focus Reset / SOS */}
            <button
              type="button"
              onClick={onOpenSOS}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-card px-2.5 sm:px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              title="10-Minute Focus Reset"
              aria-label="10-Minute Focus Reset"
            >
              <Activity className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="hidden sm:inline">SOS Reset</span>
              <span className="sm:hidden">SOS</span>
            </button>

            {/* Primary Daily Check-in */}
            <button
              type="button"
              onClick={onOpenCheckIn}
              className="inline-flex h-8 items-center gap-1.5 rounded-full bg-foreground px-3 sm:px-3.5 text-xs font-medium text-background transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              title="Record Daily Check-in"
              aria-label="Daily Check-in"
            >
              <CalendarCheck className="h-3.5 w-3.5" />
              <span>Check in</span>
            </button>

            {/* Streak & Points Compact Readout */}
            <div className="hidden items-center divide-x divide-border rounded-full border border-border bg-card text-xs font-medium md:flex">
              <button
                type="button"
                onClick={() => setActiveTab("dashboard")}
                className="inline-flex h-8 items-center gap-1.5 px-3 text-foreground transition-colors hover:bg-muted/70 rounded-l-full"
                title={`Current Streak: ${streakCount} Days (${streakLevel.name}) | Best: ${bestStreak} Days`}
                aria-label={`Current streak: ${streakCount} days`}
              >
                <Flame className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="tabular-nums">{streakCount}d</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("store")}
                className="inline-flex h-8 items-center gap-1.5 px-3 text-foreground transition-colors hover:bg-muted/70 rounded-r-full"
                title="Virtual Points Balance"
                aria-label={`Virtual points balance: ${user.points} points`}
              >
                <Coins className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="tabular-nums">{user.points}</span>
              </button>
            </div>

            <div className="mx-0.5 hidden h-5 w-px bg-border sm:block" />

            {/* Quick Hide */}
            <button
              type="button"
              onClick={onTriggerPanic}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              title="Quick-Hide Screen (Esc)"
              aria-label="Quick hide screen"
            >
              <EyeOff className="h-3.5 w-3.5" />
            </button>

            {/* PIN Lock */}
            <button
              type="button"
              onClick={onLockPin}
              className="hidden h-8 w-8 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:inline-flex"
              title="Lock Screen with PIN"
              aria-label="Lock screen with PIN"
            >
              <Lock className="h-3.5 w-3.5" />
            </button>

            {/* Theme Toggle */}
            <ThemeToggle />

            {/* Profile Menu */}
            <ProfileDropdown
              user={user}
              streak={streak}
              onLogout={onLogout}
              isLoading={isLoading}
            />
          </div>
        </div>

        {/* Clean Underline Navigation Row */}
        <nav
          aria-label="Workspace navigation"
          className="flex items-center gap-1 overflow-x-auto scrollbar-none -mb-px"
        >
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={[
                  "relative inline-flex items-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isActive
                    ? "border-foreground text-foreground"
                    : "border-transparent text-muted-foreground hover:border-border hover:text-foreground",
                ].join(" ")}
              >
                <Icon
                  className={`h-3.5 w-3.5 ${
                    isActive ? "text-foreground" : "text-muted-foreground"
                  }`}
                />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
