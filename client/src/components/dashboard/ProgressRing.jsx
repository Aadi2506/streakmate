import React from "react";
import { getStreakLevel } from "@/lib/streakLevels";
import { Activity, ArrowRight, BookOpen, Check, CheckCircle2, Flame } from "lucide-react";

export const ProgressRing = ({
  currentStreak,
  checkIns,
  onOpenCheckIn,
  onOpenSOS,
  onOpenFocus,
  onViewMilestone,
  className = "",
}) => {
  const level = getStreakLevel(currentStreak);
  const today = new Date().toISOString().split("T")[0];
  const checkedInToday = checkIns.some(
    (c) => c.date === today && c.status === "on_track"
  );

  // SVG Ring calculation
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset =
    circumference - (level.progressPercent / 100) * circumference;

  // 28-day heatmap (4 weeks)
  const daysInHeatmap = 28;
  const heatmapDays = Array.from({ length: daysInHeatmap }, (_, idx) => {
    const d = new Date();
    d.setDate(d.getDate() - (daysInHeatmap - 1 - idx));
    const dateStr = d.toISOString().split("T")[0];
    const record = checkIns.find((c) => c.date === dateStr);
    return {
      date: dateStr,
      dayNum: d.getDate(),
      dayName: d.toLocaleDateString("en-US", { weekday: "narrow" }),
      status: record ? record.status : "empty",
      isToday: dateStr === today,
    };
  });

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Next Milestone Card */}
      <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm">
        <div className="flex flex-col items-center justify-between gap-6 lg:flex-row">
          <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
            {/* Minimal Monochrome Progress Ring */}
            <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
              <svg
                className="h-full w-full -rotate-90"
                viewBox="0 0 116 116"
                aria-hidden="true"
              >
                <circle
                  cx="58"
                  cy="58"
                  r={radius}
                  stroke="currentColor"
                  strokeWidth="6"
                  className="text-muted"
                  fill="transparent"
                />
                <circle
                  cx="58"
                  cy="58"
                  r={radius}
                  stroke="currentColor"
                  strokeWidth="6"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeOffset}
                  strokeLinecap="round"
                  fill="transparent"
                  className="text-foreground transition-all duration-700 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display text-xl font-semibold tabular-nums leading-none text-foreground">
                  {Math.round(level.progressPercent)}%
                </span>
                <span className="mt-1 text-[10px] font-medium text-muted-foreground">
                  complete
                </span>
              </div>
            </div>

            {/* Milestone Copy */}
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Next milestone
              </p>

              <h3 className="font-display text-lg font-semibold tracking-tight text-foreground sm:text-xl">
                {level.daysToNextMilestone > 0 ? (
                  <>
                    <span className="tabular-nums">
                      {level.daysToNextMilestone}{" "}
                      {level.daysToNextMilestone === 1 ? "day" : "days"}
                    </span>{" "}
                    to your {level.nextMilestone}-day badge
                  </>
                ) : (
                  <span>90+ day milestone reached</span>
                )}
              </h3>

              <p className="max-w-md text-xs leading-relaxed text-muted-foreground">
                {level.daysToNextMilestone > 0 ? (
                  <>
                    Keep your streak going to unlock the{" "}
                    <span className="font-medium text-foreground">
                      {level.tier < 6 ? level.name : "next tier"}
                    </span>{" "}
                    badge and earn bonus virtual points.
                  </>
                ) : (
                  "Every unbroken day continues reinforcing your focus and routine."
                )}
              </p>

              {onViewMilestone && (
                <button
                  type="button"
                  onClick={() => onViewMilestone(level.nextMilestone)}
                  className="inline-flex items-center gap-1 pt-1 text-xs font-medium text-foreground transition-opacity hover:opacity-75"
                >
                  <span>Preview {level.nextMilestone}-day rewards</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>

          {/* Clean Action Buttons */}
          <div className="flex w-full flex-wrap items-center gap-2.5 sm:flex-nowrap lg:w-auto">
            <button
              type="button"
              onClick={onOpenCheckIn}
              className={[
                "inline-flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-medium transition-all sm:flex-initial",
                checkedInToday
                  ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                  : "bg-foreground text-background hover:opacity-90",
              ].join(" ")}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{checkedInToday ? "Checked in" : "Check in (+5 pts)"}</span>
            </button>

            <button
              type="button"
              onClick={onOpenSOS}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-border bg-background px-4 py-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted sm:flex-initial"
            >
              <Activity className="h-3.5 w-3.5 text-muted-foreground" />
              <span>Urge SOS</span>
            </button>

            {onOpenFocus && (
              <button
                type="button"
                onClick={onOpenFocus}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-border bg-background px-4 py-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted sm:flex-initial"
              >
                <BookOpen className="h-3.5 w-3.5 text-muted-foreground" />
                <span>Study focus</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 28-Day Habit Trajectory */}
      <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Flame className="h-4 w-4 text-muted-foreground" />
            <h3 className="font-display text-sm font-semibold text-foreground">
              28-day consistency
            </h3>
          </div>

          <div className="flex items-center gap-4 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-sm border border-emerald-500/40 bg-emerald-500/15" />
              <span>On track</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-sm border border-border bg-muted" />
              <span>Restart</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-sm border border-border/60 bg-background" />
              <span>Unlogged</span>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2 pt-1">
          {heatmapDays.map((d, i) => (
            <div
              key={i}
              title={`${d.date}: ${
                d.status === "on_track"
                  ? "On Track"
                  : d.status === "slipped"
                  ? "Restart Moment"
                  : "Unlogged"
              }`}
              className={[
                "flex h-12 flex-col items-center justify-center rounded-xl border transition-colors",
                d.isToday ? "ring-1 ring-foreground/40 ring-offset-1 ring-offset-card" : "",
                d.status === "on_track"
                  ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                  : d.status === "slipped"
                  ? "border-border bg-muted text-foreground"
                  : "border-border/60 bg-background/60 text-muted-foreground/70",
              ].join(" ")}
            >
              <span className="text-[10px] font-normal text-muted-foreground">
                {d.dayName}
              </span>
              <span className="mt-0.5 inline-flex items-center gap-0.5 text-xs font-medium tabular-nums">
                {d.status === "on_track" && <Check className="h-3 w-3" />}
                {d.dayNum}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
