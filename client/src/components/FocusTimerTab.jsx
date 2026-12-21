import React, { useState, useEffect } from "react";
import {
  Calendar,
  CheckCircle2,
  Clock,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import { triggerCelebration } from "@/lib/confetti";
import { SoundService } from "@/lib/audio";

export const FocusTimerTab = ({ totalSavedHours, habits, onToggleHabit }) => {
  const [timerMode, setTimerMode] = useState("work");
  const [durationMinutes, setDurationMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [completedSessions, setCompletedSessions] = useState(3);
  const [taskSubject, setTaskSubject] = useState(
    "Data Structures & Algorithms (Trees & Graphs)"
  );

  useEffect(() => {
    let interval = null;
    if (isActive && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft((s) => s - 1);
      }, 1000);
    } else if (secondsLeft === 0 && isActive) {
      setIsActive(false);
      triggerCelebration();
      SoundService.playMilestoneFanfare();
      if (timerMode === "work") {
        setCompletedSessions((c) => c + 1);
        setTimerMode("break");
        setSecondsLeft(5 * 60);
      } else {
        setTimerMode("work");
        setSecondsLeft(durationMinutes * 60);
      }
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, secondsLeft, timerMode, durationMinutes]);

  const toggleTimer = () => setIsActive(!isActive);
  const resetTimer = (mins = durationMinutes) => {
    setIsActive(false);
    setDurationMinutes(mins);
    setSecondsLeft(mins * 60);
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 pb-16 pt-6 sm:px-6 lg:px-8 animate-fadeIn">
      {/* Header */}
      <div className="rounded-2xl border border-border/80 bg-card p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Deep work timer
            </p>
            <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Study &amp; Focus Timer
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
              Redirect restlessness into structured study blocks. Focused
              sprints compound daily momentum into tangible academic progress.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start rounded-xl border border-border bg-background/80 px-4 py-3 md:self-auto">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-muted text-foreground">
              <Clock className="h-4 w-4" />
            </div>
            <div>
              <div className="text-[11px] font-medium text-muted-foreground">
                Reclaimed hours
              </div>
              <div className="font-display text-lg font-semibold tabular-nums text-foreground">
                {totalSavedHours} hrs
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main Clock */}
        <div className="flex flex-col items-center justify-between space-y-8 rounded-2xl border border-border/80 bg-card p-6 text-center shadow-sm sm:p-10 lg:col-span-2">
          <div className="inline-flex flex-wrap justify-center gap-1 rounded-full border border-border bg-muted/40 p-1">
            {[
              { mode: "work", mins: 25, label: "Focus (25m)" },
              { mode: "work", mins: 50, label: "Deep study (50m)" },
              { mode: "break", mins: 5, label: "Break (5m)" },
            ].map((item) => {
              const isSelected =
                timerMode === item.mode && durationMinutes === item.mins;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    setTimerMode(item.mode);
                    resetTimer(item.mins);
                  }}
                  className={[
                    "rounded-full px-4 py-1.5 text-xs font-medium transition-colors",
                    isSelected
                      ? "bg-foreground text-background shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  ].join(" ")}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="space-y-3 py-4">
            <div className="font-display text-6xl font-semibold tabular-nums tracking-tight text-foreground sm:text-7xl md:text-8xl">
              {formatTime(secondsLeft)}
            </div>
            <div className="inline-flex items-center gap-2 text-xs text-muted-foreground">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  timerMode === "work" ? "bg-emerald-500" : "bg-foreground/50"
                }`}
              />
              <span className="font-medium text-foreground">
                {timerMode === "work" ? "Focus sprint" : "Rest break"}
              </span>
              <span>·</span>
              <span className="tabular-nums">
                Session #{completedSessions + 1}
              </span>
            </div>
          </div>

          <div className="w-full max-w-md space-y-5">
            <input
              type="text"
              value={taskSubject}
              onChange={(e) => setTaskSubject(e.target.value)}
              placeholder="What are you working on?"
              className="w-full rounded-full border border-border bg-background px-4 py-2.5 text-center text-xs text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none sm:text-sm"
            />

            <div className="flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={toggleTimer}
                className="inline-flex items-center gap-2 rounded-full bg-foreground px-7 py-2.5 text-xs font-medium text-background transition-opacity hover:opacity-90 sm:text-sm"
              >
                {isActive ? (
                  <Pause className="h-4 w-4" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
                <span>{isActive ? "Pause timer" : "Start focus"}</span>
              </button>

              <button
                type="button"
                onClick={() => resetTimer()}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                title="Reset timer"
                aria-label="Reset timer"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Replacement Habits */}
        <div className="space-y-4 rounded-2xl border border-border/80 bg-card p-6 shadow-sm">
          <div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <h3 className="font-display text-sm font-semibold text-foreground">
                Replacement habits
              </h3>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              Schedule healthy anchors during late-night hours so time stays
              structured.
            </p>
          </div>

          <div className="space-y-2.5">
            {habits.map((h) => (
              <div
                key={h.id}
                className="space-y-2.5 rounded-xl border border-border/80 bg-background/70 p-4 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-semibold text-foreground">
                    {h.title}
                  </span>
                  <span className="whitespace-nowrap rounded-full border border-border bg-muted/60 px-2 py-0.5 font-mono text-[10px] font-medium text-muted-foreground">
                    {h.timeSlot}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-border/60 pt-2 text-[11px] text-muted-foreground">
                  <span>
                    Done{" "}
                    <strong className="font-medium text-foreground tabular-nums">
                      {h.completedCount}
                    </strong>{" "}
                    times
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleHabit(h.id)}
                    className="inline-flex items-center gap-1 font-medium text-emerald-600 transition-opacity hover:opacity-75 dark:text-emerald-400"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Log (+1)</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
