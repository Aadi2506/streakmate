import React from "react";
import { Flame } from "lucide-react";
import { getStreakLevel } from "@/lib/streakLevels";

export const StreakFlame = ({
  currentStreak,
  bestStreak,
  size = "md",
  showDetails = true,
  className = "",
  onClick,
}) => {
  const level = getStreakLevel(currentStreak);

  const sizeMap = {
    sm: {
      iconBox: "h-9 w-9",
      icon: "h-4 w-4",
      numSize: "text-2xl",
      padding: "p-4",
    },
    md: {
      iconBox: "h-11 w-11",
      icon: "h-5 w-5",
      numSize: "text-4xl",
      padding: "p-5 sm:p-6",
    },
    lg: {
      iconBox: "h-14 w-14",
      icon: "h-6 w-6",
      numSize: "text-5xl",
      padding: "p-6 sm:p-8",
    },
  }[size];

  return (
    <div
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      className={[
        "flex flex-col items-center justify-center rounded-2xl border border-border/80 bg-background/80 text-center transition-colors",
        sizeMap.padding,
        onClick ? "cursor-pointer hover:border-foreground/25 hover:bg-muted/40" : "",
        className,
      ].join(" ")}
    >
      <div
        className={`flex items-center justify-center rounded-full border border-border bg-card text-foreground ${sizeMap.iconBox}`}
      >
        <Flame className={sizeMap.icon} />
      </div>

      <div className="mt-3.5 flex items-baseline justify-center gap-1.5">
        <span
          className={`${sizeMap.numSize} font-display font-semibold tabular-nums leading-none tracking-tight text-foreground`}
        >
          {currentStreak}
        </span>
        <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          {currentStreak === 1 ? "day" : "days"}
        </span>
      </div>

      {showDetails && (
        <div className="mt-2.5 flex flex-col items-center gap-1">
          <span className="inline-flex items-center rounded-full border border-border bg-card px-2.5 py-0.5 text-[11px] font-medium text-foreground">
            {level.name}
          </span>
          {bestStreak !== undefined && (
            <span className="text-[11px] text-muted-foreground">
              Best record{" "}
              <span className="font-medium text-foreground tabular-nums">
                {bestStreak}d
              </span>
            </span>
          )}
        </div>
      )}
    </div>
  );
};
