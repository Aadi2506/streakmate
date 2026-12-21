import React, { useState } from "react";
import {
  AlertTriangle,
  Check,
  Download,
  EyeOff,
  FileText,
  Lock,
  ShieldCheck,
  Target,
  Trash2,
} from "lucide-react";
import { StorageService } from "@/lib/storage";

export const SettingsTab = ({
  user,
  onUpdateUser,
  onResetOnboarding,
  onExportData,
  onDeleteAccount,
}) => {
  const [pin, setPin] = useState(user.pinCode || "1234");
  const [pinEnabled, setPinEnabled] = useState(!!user.pinCode);
  const [notificationPreview, setNotificationPreview] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [editWhyNote, setEditWhyNote] = useState(user.goal?.whyNote || "");
  const [selectedGoalType, setSelectedGoalType] = useState(
    user.goal?.type || "quit_fully"
  );
  const [targetPerWeek, setTargetPerWeek] = useState(
    user.goal?.targetPerWeek ?? 0
  );
  const [exporting, setExporting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleExportData = async () => {
    setExporting(true);
    try {
      if (onExportData) {
        await onExportData();
      } else {
        const data = StorageService.exportData();
        const blob = new Blob([JSON.stringify(data, null, 2)], {
          type: "application/json",
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `streakmates_export_${
          new Date().toISOString().split("T")[0]
        }.json`;
        a.click();
        URL.revokeObjectURL(url);
      }
    } finally {
      setExporting(false);
    }
  };

  const handlePermanentDelete = async () => {
    setDeleting(true);
    try {
      if (onDeleteAccount) {
        await onDeleteAccount();
      } else {
        StorageService.permanentlyDeleteAllData();
      }
    } finally {
      setDeleting(false);
      setShowConfirmDelete(false);
    }
  };

  const handleSavePin = () => {
    onUpdateUser({ pinCode: pinEnabled ? pin : undefined });
    alert("Security PIN settings saved successfully!");
  };

  const handleSaveWhy = () => {
    if (user.goal) {
      onUpdateUser({
        goal: {
          ...user.goal,
          whyNote: editWhyNote,
        },
      });
      alert("Personal commitment anchor updated!");
    }
  };

  const handleSaveGoal = () => {
    onUpdateUser({
      goal: {
        type: selectedGoalType,
        targetPerWeek: selectedGoalType === "quit_fully" ? 0 : targetPerWeek,
        hoursPerDaySaved: user.goal?.hoursPerDaySaved ?? 1.5,
        whyNote: editWhyNote || (user.goal?.whyNote ?? ""),
        startDate: user.goal?.startDate ?? new Date().toISOString(),
      },
    });
    alert("Habit goal target updated and synced with server!");
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 pb-16 pt-6 sm:px-6 lg:px-8 animate-fadeIn">
      {/* Header */}
      <div className="rounded-2xl border border-border/80 bg-card p-6 sm:p-8 shadow-sm space-y-2">
        <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>India DPDP Act 2023 &amp; Privacy First</span>
        </p>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Privacy, Security &amp; Data Rights
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Zero third-party trackers, zero data sharing with advertisers, full
          JSON export, and single-click permanent erasure.
        </p>
      </div>

      {/* Habit Target Configuration */}
      <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <Target className="h-4 w-4 text-muted-foreground" />
          <h2 className="font-display text-sm font-semibold text-foreground">
            Habit target configuration
          </h2>
        </div>
        <p className="text-xs text-muted-foreground">
          Choose between complete clean streaks or a gradual weekly ceiling.
        </p>

        <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => {
              setSelectedGoalType("quit_fully");
              setTargetPerWeek(0);
            }}
            className={[
              "rounded-xl border p-4 text-left transition-colors",
              selectedGoalType === "quit_fully"
                ? "border-foreground bg-muted/40"
                : "border-border bg-background/60 hover:bg-muted/20",
            ].join(" ")}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-foreground">
                Quit fully (zero slips)
              </span>
              {selectedGoalType === "quit_fully" && (
                <Check className="h-4 w-4 text-foreground" />
              )}
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
              Full reset aimed at deep study focus and consistent sleep.
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedGoalType("reduce_target");
              if (targetPerWeek === 0) setTargetPerWeek(2);
            }}
            className={[
              "rounded-xl border p-4 text-left transition-colors",
              selectedGoalType !== "quit_fully"
                ? "border-foreground bg-muted/40"
                : "border-border bg-background/60 hover:bg-muted/20",
            ].join(" ")}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-foreground">
                Reduce gradually
              </span>
              {selectedGoalType !== "quit_fully" && (
                <Check className="h-4 w-4 text-foreground" />
              )}
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
              Controlled limit with a strict weekly ceiling to step down steadily.
            </p>
          </button>
        </div>

        {selectedGoalType !== "quit_fully" && (
          <div className="space-y-2 rounded-xl border border-border bg-muted/30 p-4 animate-fadeIn">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-foreground">
                Weekly target allowance
              </span>
              <span className="font-semibold tabular-nums text-foreground">
                {targetPerWeek} / week
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="5"
              step="1"
              value={targetPerWeek}
              onChange={(e) => setTargetPerWeek(parseInt(e.target.value, 10))}
              className="w-full cursor-pointer accent-foreground"
            />
          </div>
        )}

        <button
          type="button"
          onClick={handleSaveGoal}
          className="rounded-full bg-foreground px-5 py-2 text-xs font-medium text-background transition-opacity hover:opacity-90"
        >
          Save goal target
        </button>
      </div>

      {/* Discreet Notifications & PIN Lock */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="space-y-4 rounded-2xl border border-border/80 bg-card p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <EyeOff className="h-4 w-4 text-muted-foreground" />
            <h2 className="font-display text-sm font-semibold text-foreground">
              Discreet notifications
            </h2>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Ensure push previews never reveal sensitive context on shared screens.
          </p>

          <div className="space-y-3 pt-1">
            <div className="space-y-1 rounded-xl border border-border bg-muted/30 p-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-medium text-foreground">
                  Generic title
                </span>
                <span className="font-mono text-muted-foreground">
                  &quot;Daily check-in&quot;
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground">
                Preview: &quot;Time for your daily campus progress check-in.&quot;
              </p>
            </div>

            <button
              type="button"
              onClick={() => setNotificationPreview(!notificationPreview)}
              className="w-full rounded-full border border-border bg-background py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
            >
              {notificationPreview ? "Hide preview" : "Preview notification"}
            </button>

            {notificationPreview && (
              <div className="space-y-1 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs animate-fadeIn">
                <div className="font-semibold text-emerald-700 dark:text-emerald-400">
                  StreakMates · Now
                </div>
                <div className="text-[11px] text-foreground/80">
                  Daily check-in: Log today&apos;s campus habit progress in 15 seconds.
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-border/80 bg-card p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-muted-foreground" />
            <h2 className="font-display text-sm font-semibold text-foreground">
              App PIN lock
            </h2>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Require a 4-digit PIN when opening the workspace on shared devices.
          </p>

          <div className="space-y-3 pt-1">
            <label className="flex cursor-pointer items-center gap-2.5 text-xs text-foreground">
              <input
                type="checkbox"
                checked={pinEnabled}
                onChange={(e) => setPinEnabled(e.target.checked)}
                className="h-4 w-4 cursor-pointer rounded accent-foreground"
              />
              <span>Enable 4-digit security PIN</span>
            </label>

            {pinEnabled && (
              <div className="flex items-center gap-2 animate-fadeIn">
                <input
                  type="password"
                  maxLength={4}
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="1234"
                  className="w-24 rounded-xl border border-border bg-background px-3 py-2 text-center font-mono text-sm text-foreground focus:border-foreground focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleSavePin}
                  className="rounded-full bg-foreground px-4 py-2 text-xs font-medium text-background transition-opacity hover:opacity-90"
                >
                  Save PIN
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Anchor Note */}
      <div className="space-y-4 rounded-2xl border border-border/80 bg-card p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-muted-foreground" />
          <h2 className="font-display text-sm font-semibold text-foreground">
            Personal focus anchor
          </h2>
        </div>
        <textarea
          rows={3}
          value={editWhyNote}
          onChange={(e) => setEditWhyNote(e.target.value)}
          placeholder="Why are you building this habit?"
          className="w-full rounded-xl border border-border bg-background p-3.5 text-xs text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none"
        />
        <button
          type="button"
          onClick={handleSaveWhy}
          className="rounded-full border border-border bg-background px-4 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
        >
          Update note
        </button>
      </div>

      {/* Data Rights */}
      <div className="space-y-4 rounded-2xl border border-border/80 bg-card p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-muted-foreground" />
          <h2 className="font-display text-sm font-semibold text-foreground">
            Data export &amp; erasure
          </h2>
        </div>
        <p className="text-xs text-muted-foreground">
          You retain full ownership over your account data at all times.
        </p>

        <div className="flex flex-wrap gap-2.5 pt-1">
          <button
            type="button"
            disabled={exporting}
            onClick={handleExportData}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5 text-muted-foreground" />
            <span>{exporting ? "Exporting..." : "Export data (JSON)"}</span>
          </button>

          <button
            type="button"
            onClick={onResetOnboarding}
            className="rounded-full border border-border bg-background px-4 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            Restart onboarding
          </button>

          <button
            type="button"
            onClick={() => setShowConfirmDelete(true)}
            className="inline-flex items-center gap-2 rounded-full border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-500/15 dark:text-rose-300"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Delete account</span>
          </button>
        </div>

        {showConfirmDelete && (
          <div className="space-y-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-5 animate-fadeIn">
            <div className="flex items-center gap-2 text-xs font-semibold text-rose-700 dark:text-rose-300">
              <AlertTriangle className="h-4 w-4" />
              <span>This action is permanent and cannot be undone.</span>
            </div>
            <p className="text-xs leading-relaxed text-foreground/80">
              All check-in logs, streaks, virtual points, and challenge records
              will be permanently erased from the database and this device.
            </p>
            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setShowConfirmDelete(false)}
                className="rounded-full border border-border bg-background px-4 py-1.5 text-xs font-medium text-foreground"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handlePermanentDelete}
                className="rounded-full bg-rose-600 px-4 py-1.5 text-xs font-medium text-white hover:bg-rose-500 disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Confirm permanent deletion"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
