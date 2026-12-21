import React, { useState } from "react";
import {
  ArrowRight,
  ChevronRight,
  Clock,
  Coins,
  Flame,
  ShieldCheck,
  Swords,
  TrendingUp,
} from "lucide-react";
import { getStreakLevel } from "@/lib/streakLevels";
import { getTimeGreeting, getDailyMotivation } from "@/lib/motivation";
import { StreakFlame } from "@/components/dashboard/StreakFlame";
import { ProgressRing } from "@/components/dashboard/ProgressRing";
import { MilestoneModal } from "@/components/dashboard/MilestoneModal";

export const DashboardTab = ({
  user,
  streak,
  checkIns,
  activeChallenge,
  completedChallenge,
  onOpenCheckIn,
  onOpenSOS,
  onNavigateTab,
  onOpenWinMoment,
  onOpenReport,
}) => {
  const [previewMilestone, setPreviewMilestone] = useState(null);
  const hoursPerDay = user.goal?.hoursPerDaySaved || 1.5;
  const totalHoursSaved = (streak.totalCleanDays * hoursPerDay).toFixed(1);

  const displayName = user.nickname || user.name || "there";
  const rawGreeting = getTimeGreeting(displayName);
  // Clean accidental whitespace before punctuation (e.g. "Good morning , Name")
  const greeting = rawGreeting.replace(/\s+,/g, ",");
  const dailyMotivation = getDailyMotivation();
  const streakLevel = getStreakLevel(streak.currentStreak);

  const todayLabel = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 pb-16 pt-6 sm:px-6 lg:px-8 animate-fadeIn">
      {/* Welcome & Current Streak Overview */}
      <div className="rounded-2xl border border-border/80 bg-card p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-4">
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span>{todayLabel}</span>
            </div>

            <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              {greeting}
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
              &ldquo;{dailyMotivation}&rdquo;
            </p>

            {user.goal?.whyNote && (
              <div className="inline-flex flex-wrap items-center gap-1.5 rounded-lg border border-border/80 bg-muted/40 px-3 py-1.5 text-xs text-muted-foreground">
                <span className="font-medium text-foreground">Focus note:</span>
                <span>{user.goal.whyNote}</span>
              </div>
            )}
          </div>

          <div className="w-full shrink-0 lg:w-64">
            <StreakFlame
              currentStreak={streak.currentStreak}
              bestStreak={streak.bestStreak}
              size="md"
              onClick={() => setPreviewMilestone(streakLevel.nextMilestone)}
            />
          </div>
        </div>
      </div>

      {/* 4-Column Metric Grid */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {/* Current Streak */}
        <div className="rounded-2xl border border-border/80 bg-card p-5 transition-colors hover:border-foreground/20">
          <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>Current streak</span>
            <Flame className="h-4 w-4" />
          </div>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="font-display text-3xl font-semibold tracking-tight text-foreground tabular-nums">
              {streak.currentStreak}
            </span>
            <span className="text-xs font-medium text-muted-foreground">days</span>
          </div>
          <p className="mt-1.5 text-xs text-muted-foreground">
            Best record:{" "}
            <span className="font-medium text-foreground tabular-nums">
              {streak.bestStreak}
            </span>{" "}
            days
          </p>
        </div>

        {/* Total Clean Days */}
        <div className="rounded-2xl border border-border/80 bg-card p-5 transition-colors hover:border-foreground/20">
          <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>Clean days</span>
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="font-display text-3xl font-semibold tracking-tight text-foreground tabular-nums">
              {streak.totalCleanDays}
            </span>
            <span className="text-xs font-medium text-muted-foreground">days</span>
          </div>
          <p className="mt-1.5 text-xs text-muted-foreground">
            Total logged momentum
          </p>
        </div>

        {/* Hours Reclaimed */}
        <div className="rounded-2xl border border-border/80 bg-card p-5 transition-colors hover:border-foreground/20">
          <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>Hours reclaimed</span>
            <Clock className="h-4 w-4" />
          </div>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="font-display text-3xl font-semibold tracking-tight text-foreground tabular-nums">
              {totalHoursSaved}
            </span>
            <span className="text-xs font-medium text-muted-foreground">hrs</span>
          </div>
          <p className="mt-1.5 text-xs text-muted-foreground">
            Invested in study &amp; health
          </p>
        </div>

        {/* Virtual Points */}
        <div className="rounded-2xl border border-border/80 bg-card p-5 transition-colors hover:border-foreground/20">
          <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>Virtual points</span>
            <Coins className="h-4 w-4" />
          </div>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="font-display text-3xl font-semibold tracking-tight text-foreground tabular-nums">
              {user.points}
            </span>
            <span className="text-xs font-medium text-muted-foreground">pts</span>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab("store")}
            className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <span>Open store</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Milestone Progress Ring & 28-Day Heatmap */}
      <ProgressRing
        currentStreak={streak.currentStreak}
        checkIns={checkIns}
        onOpenCheckIn={onOpenCheckIn}
        onOpenSOS={onOpenSOS}
        onOpenFocus={() => onNavigateTab("focus")}
        onViewMilestone={(milestoneDays) => setPreviewMilestone(milestoneDays)}
      />

      {/* 1-on-1 Challenge Spotlight */}
      <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-foreground">
              <Swords className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold tracking-tight text-foreground">
                Buddy Challenges
              </h2>
              <p className="text-xs text-muted-foreground">
                Virtual points pool with mutual daily verification
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab("challenge")}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            <span>Challenge hub</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {completedChallenge && (
          <div className="mt-4 flex flex-col items-start justify-between gap-4 rounded-xl border border-border bg-muted/30 p-4 sm:flex-row sm:items-center">
            <div>
              <div className="text-[11px] font-medium uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Completed · {completedChallenge.title}
              </div>
              <div className="mt-0.5 text-sm font-semibold text-foreground">
                Winner: {completedChallenge.winnerNickname} (+
                {completedChallenge.stakePoints * 2} pts)
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {completedChallenge.creatorNickname} vs{" "}
                {completedChallenge.opponentNickname} (
                {completedChallenge.durationDays} days)
              </p>
            </div>

            <div className="flex w-full items-center gap-2 sm:w-auto">
              <button
                type="button"
                onClick={() => onOpenWinMoment(completedChallenge)}
                className="flex-1 rounded-full bg-foreground px-4 py-2 text-xs font-medium text-background transition-opacity hover:opacity-90 sm:flex-initial"
              >
                View summary
              </button>
              <button
                type="button"
                onClick={() => onOpenReport(completedChallenge)}
                className="flex-1 rounded-full border border-border bg-background px-4 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted sm:flex-initial"
              >
                Report
              </button>
            </div>
          </div>
        )}

        {activeChallenge ? (
          <div className="mt-4 flex flex-col items-start justify-between gap-4 rounded-xl border border-border bg-muted/30 p-4 sm:flex-row sm:items-center">
            <div>
              <div className="text-sm font-semibold text-foreground">
                {activeChallenge.title}
              </div>
              <div className="mt-0.5 text-xs text-muted-foreground">
                Active with{" "}
                <span className="font-medium text-foreground">
                  {activeChallenge.opponentNickname}
                </span>{" "}
                · Stake: {activeChallenge.stakePoints} pts each (Pool:{" "}
                {activeChallenge.stakePoints * 2})
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigateTab("challenge")}
              className="w-full rounded-full bg-foreground px-4 py-2 text-xs font-medium text-background transition-opacity hover:opacity-90 sm:w-auto"
            >
              Open challenge
            </button>
          </div>
        ) : (
          !completedChallenge && (
            <div className="mt-4 flex flex-col items-start justify-between gap-3 rounded-xl border border-dashed border-border bg-muted/20 p-4 sm:flex-row sm:items-center">
              <p className="text-xs text-muted-foreground">
                No active 1-on-1 challenges yet. Pair up with a friend to stake
                virtual points on daily consistency.
              </p>
              <button
                type="button"
                onClick={() => onNavigateTab("challenge")}
                className="shrink-0 rounded-full border border-border bg-background px-4 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
              >
                Start a challenge
              </button>
            </div>
          )
        )}
      </div>

      {/* Risk Pattern Insights */}
      <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm">
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
          <h3>Focus &amp; Risk Patterns</h3>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-border/80 bg-border/80 md:grid-cols-3">
          <div className="bg-background/80 p-4 space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-medium text-muted-foreground">
                High-risk window
              </span>
              <span className="font-semibold text-foreground tabular-nums">
                11:00 PM – 1:30 AM
              </span>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Most late-night slips happen during solitary phone use in bed.
            </p>
          </div>

          <div className="bg-background/80 p-4 space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-medium text-muted-foreground">
                Top trigger
              </span>
              <span className="font-semibold text-foreground">
                Study fatigue
              </span>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Exam stress drives impulse cravings. Pace blocks with the study
              timer.
            </p>
          </div>

          <div className="bg-background/80 p-4 space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-medium text-muted-foreground">
                Protective habit
              </span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                10-min reset
              </span>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Ten minutes of 4-7-8 breathing breaks the peak of most urges.
            </p>
          </div>
        </div>
      </div>

      {/* Milestone Modal */}
      {previewMilestone !== null && (
        <MilestoneModal
          days={previewMilestone}
          onClose={() => setPreviewMilestone(null)}
        />
      )}
    </div>
  );
};
