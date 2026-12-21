import React, { useState } from "react";
import {
  Award,
  Check,
  Coins,
  History,
  Palette,
  ShoppingBag,
} from "lucide-react";
import { triggerCelebration } from "@/lib/confetti";

const COSMETIC_AVATARS = [
  { emoji: "🐺", name: "Wolf Pack", cost: 0, unlocked: true },
  { emoji: "🦁", name: "Hostel Lion", cost: 0, unlocked: true },
  { emoji: "🦅", name: "Sky Falcon", cost: 20, unlocked: false },
  { emoji: "⚡", name: "Flash Bolt", cost: 30, unlocked: false },
  { emoji: "🌿", name: "Zen Bloom", cost: 40, unlocked: false },
  { emoji: "🐉", name: "Iron Dragon", cost: 75, unlocked: false },
  { emoji: "🦊", name: "Stealth Fox", cost: 60, unlocked: false },
  { emoji: "🥋", name: "Zen Master", cost: 100, unlocked: false },
];

const THEMES = [
  {
    id: "slate",
    name: "Slate Minimal (Default)",
    desc: "Clean, discreet dark slate for library study",
    cost: 0,
  },
  {
    id: "midnight",
    name: "Midnight Navy",
    desc: "Deep indigo & calm midnight tones",
    cost: 40,
  },
  {
    id: "emerald",
    name: "Emerald Forest",
    desc: "Balanced organic greens for focus",
    cost: 50,
  },
  {
    id: "amber",
    name: "Sunset Ember",
    desc: "Warm muted gold and amber tones",
    cost: 60,
  },
];

export const StoreTab = ({
  user,
  badges,
  transactions,
  onUpdateAvatar,
  onUpdateTheme,
}) => {
  const [activeSubTab, setActiveSubTab] = useState("shop");

  const handleBuyAvatar = (avatar, cost) => {
    if (user.avatar === avatar) return;
    if (user.points < cost) {
      alert(
        `Insufficient virtual points. You need ${cost} pts, have ${user.points} pts.`
      );
      return;
    }
    triggerCelebration();
    onUpdateAvatar(avatar, cost);
  };

  const handleBuyTheme = (themeId, cost) => {
    if (user.theme === themeId) return;
    if (user.points < cost) {
      alert(
        `Insufficient virtual points. You need ${cost} pts, have ${user.points} pts.`
      );
      return;
    }
    triggerCelebration();
    onUpdateTheme(themeId, cost);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 pb-16 pt-6 sm:px-6 lg:px-8 animate-fadeIn">
      {/* Header */}
      <div className="rounded-2xl border border-border/80 bg-card p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Virtual points economy
            </p>
            <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Store, Badges &amp; Ledger
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
              Virtual points are earned through consistency, peer support, and
              challenges. Cosmetic upgrades only—never real money.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start rounded-xl border border-border bg-background/80 px-4 py-3 sm:self-auto">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-muted text-foreground">
              <Coins className="h-4 w-4" />
            </div>
            <div>
              <div className="text-[11px] font-medium text-muted-foreground">
                Current balance
              </div>
              <div className="font-display text-lg font-semibold tabular-nums text-foreground">
                {user.points} pts
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-border/70 scrollbar-none">
        {[
          { id: "shop", label: "Cosmetics", icon: ShoppingBag },
          {
            id: "badges",
            label: `Badges (${badges.filter((b) => b.unlocked).length}/${badges.length})`,
            icon: Award,
          },
          { id: "ledger", label: "Ledger", icon: History },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSubTab(tab.id)}
              className={[
                "inline-flex items-center gap-1.5 whitespace-nowrap border-b-2 px-3.5 py-2.5 text-xs font-medium transition-colors -mb-px",
                isActive
                  ? "border-foreground text-foreground"
                  : "border-transparent text-muted-foreground hover:border-border hover:text-foreground",
              ].join(" ")}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Shop */}
      {activeSubTab === "shop" && (
        <div className="space-y-8">
          <div className="space-y-4">
            <h2 className="font-display text-sm font-semibold text-foreground">
              Avatars
            </h2>
            <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
              {COSMETIC_AVATARS.map((item) => {
                const isCurrent = user.avatar === item.emoji;
                return (
                  <div
                    key={item.emoji}
                    className={[
                      "flex flex-col items-center justify-between space-y-3 rounded-2xl border p-5 text-center transition-colors",
                      isCurrent
                        ? "border-foreground bg-card shadow-sm"
                        : "border-border/80 bg-card/70 hover:border-foreground/20",
                    ].join(" ")}
                  >
                    <div className="flex h-14 w-14 items-center justify-center rounded-full border border-border bg-muted/50 text-3xl">
                      {item.emoji}
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-foreground">
                        {item.name}
                      </div>
                      <div className="mt-0.5 text-[11px] font-medium text-muted-foreground tabular-nums">
                        {item.cost === 0 ? "Free" : `${item.cost} pts`}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleBuyAvatar(item.emoji, item.cost)}
                      disabled={isCurrent}
                      className={[
                        "inline-flex w-full items-center justify-center gap-1 rounded-full py-1.5 text-xs font-medium transition-colors",
                        isCurrent
                          ? "bg-muted text-foreground cursor-default"
                          : "border border-border bg-background text-foreground hover:bg-muted",
                      ].join(" ")}
                    >
                      {isCurrent && <Check className="h-3.5 w-3.5" />}
                      <span>{isCurrent ? "Equipped" : "Equip"}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="flex items-center gap-2 font-display text-sm font-semibold text-foreground">
              <Palette className="h-4 w-4 text-muted-foreground" />
              <span>Interface themes</span>
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {THEMES.map((theme) => {
                const isCurrent = user.theme === theme.id;
                return (
                  <div
                    key={theme.id}
                    className={[
                      "flex items-center justify-between gap-4 rounded-2xl border p-5 transition-colors",
                      isCurrent
                        ? "border-foreground bg-card shadow-sm"
                        : "border-border/80 bg-card/70 hover:border-foreground/20",
                    ].join(" ")}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                        <span>{theme.name}</span>
                        {isCurrent && (
                          <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-foreground">
                            Active
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {theme.desc}
                      </p>
                      <div className="text-[11px] font-medium text-muted-foreground tabular-nums">
                        {theme.cost === 0 ? "Included" : `${theme.cost} pts`}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleBuyTheme(theme.id, theme.cost)}
                      disabled={isCurrent}
                      className={[
                        "whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-medium transition-colors",
                        isCurrent
                          ? "bg-muted text-foreground cursor-default"
                          : "border border-border bg-background text-foreground hover:bg-muted",
                      ].join(" ")}
                    >
                      {isCurrent ? "Active" : "Apply"}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Badges */}
      {activeSubTab === "badges" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
          {badges.map((b) => (
            <div
              key={b.id}
              className={[
                "flex flex-col justify-between rounded-2xl border p-5 space-y-3",
                b.unlocked
                  ? "border-border/80 bg-card shadow-sm"
                  : "border-border/60 bg-card/40 opacity-60",
              ].join(" ")}
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-muted/40 text-2xl">
                    {b.icon}
                  </span>
                  <span
                    className={[
                      "rounded-full border px-2 py-0.5 text-[10px] font-medium",
                      b.unlocked
                        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                        : "border-border bg-muted text-muted-foreground",
                    ].join(" ")}
                  >
                    {b.unlocked ? "Unlocked" : "Locked"}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-foreground">
                  {b.name}
                </h3>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {b.description}
                </p>
              </div>
              <div className="border-t border-border/60 pt-3 text-[11px] text-muted-foreground">
                {b.unlocked
                  ? `Achieved ${b.unlockedAt}`
                  : "Keep your streak going to unlock"}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Ledger */}
      {activeSubTab === "ledger" && (
        <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-border/70 pb-3">
            <h3 className="font-display text-sm font-semibold text-foreground">
              Points ledger
            </h3>
            <span className="text-xs text-muted-foreground">Immutable log</span>
          </div>

          <div className="divide-y divide-border/70">
            {transactions.map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between py-3 text-xs"
              >
                <div>
                  <div className="font-medium text-foreground">{tx.reason}</div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">
                    {new Date(tx.timestamp).toLocaleString()}
                  </div>
                </div>
                <div
                  className={[
                    "font-mono text-sm font-semibold tabular-nums",
                    tx.amount > 0
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-foreground",
                  ].join(" ")}
                >
                  {tx.amount > 0 ? `+${tx.amount}` : tx.amount} pts
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
