import React, { useState, useEffect, useRef } from "react";
import {
  BrainCircuit,
  Check,
  CheckCircle2,
  Droplets,
  Dumbbell,
  Pause,
  Play,
  Send,
  ShieldCheck,
  Timer,
  Wind,
  X,
} from "lucide-react";
import { triggerCelebration } from "@/lib/confetti";
import { SoundService } from "@/lib/audio";

export const UrgeSupportModal = ({
  onClose,
  friends,
  onLogSOSWin,
  onSendPing,
}) => {
  const [activeMode, setActiveMode] = useState("breathing");
  const [timeLeft, setTimeLeft] = useState(600);
  const [isRunning, setIsRunning] = useState(true);
  const [breathPhase, setBreathPhase] = useState("Inhale");
  const [breathTimer, setBreathTimer] = useState(4);
  const [exercises, setExercises] = useState({
    pushups: false,
    standUp: false,
    stretch: false,
    walk: false,
  });
  const [puzzleQ] = useState(() => {
    const a = Math.floor(Math.random() * 25) + 15;
    const b = Math.floor(Math.random() * 30) + 18;
    return { a, b, ans: a + b };
  });
  const [puzzleInput, setPuzzleInput] = useState("");
  const [puzzleSolved, setPuzzleSolved] = useState(false);
  const [selectedFriend, setSelectedFriend] = useState(friends[0]?.id || "");
  const [pingSent, setPingSent] = useState(false);
  const feelingBefore = 4;
  const [feelingAfter, setFeelingAfter] = useState(2);
  const [showCompletion, setShowCompletion] = useState(false);
  const previouslyFocusedRef = useRef(null);

  useEffect(() => {
    previouslyFocusedRef.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
      if (
        previouslyFocusedRef.current &&
        typeof previouslyFocusedRef.current.focus === "function"
      ) {
        previouslyFocusedRef.current.focus();
      }
    };
  }, [onClose]);

  useEffect(() => {
    let interval = null;
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, timeLeft]);

  useEffect(() => {
    if (activeMode !== "breathing") return;
    const interval = setInterval(() => {
      setBreathTimer((prev) => {
        if (prev <= 1) {
          if (breathPhase === "Inhale") {
            setBreathPhase("Hold");
            return 7;
          } else if (breathPhase === "Hold") {
            setBreathPhase("Exhale");
            return 8;
          } else {
            setBreathPhase("Inhale");
            return 4;
          }
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [activeMode, breathPhase]);

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const handleCheckMath = () => {
    if (parseInt(puzzleInput, 10) === puzzleQ.ans) {
      setPuzzleSolved(true);
    }
  };

  const handleSendBuddyPing = () => {
    if (!selectedFriend) return;
    onSendPing(
      selectedFriend,
      "Hey mate, taking a quick 10-minute study reset. Free for a 2-minute chat or coffee?"
    );
    setPingSent(true);
  };

  const handleFinishSOS = () => {
    SoundService.playCheckInSuccess();
    triggerCelebration();
    onLogSOSWin(
      activeMode,
      feelingBefore,
      feelingAfter,
      "10-minute compassionate reset completed successfully"
    );
    onClose();
  };

  const modes = [
    { id: "breathing", label: "4-7-8 Breath", icon: Wind },
    { id: "cold_water", label: "Cold Water", icon: Droplets },
    { id: "movement", label: "Movement", icon: Dumbbell },
    { id: "puzzle", label: "Brain Sprint", icon: BrainCircuit },
    { id: "buddy", label: "Buddy Ping", icon: Send },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="urge-support-title"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-background/80 p-3 backdrop-blur-sm sm:p-4 animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative my-auto max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-border bg-card p-5 text-left shadow-2xl sm:p-7">
        {/* Close */}
        <button
          type="button"
          onClick={onClose}
          className="absolute right-5 top-5 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          aria-label="Close Focus Reset dialog"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Header */}
        <div className="flex items-center justify-between border-b border-border/70 pb-4 pr-10">
          <div className="space-y-0.5">
            <h2
              id="urge-support-title"
              className="font-display text-base font-semibold tracking-tight text-foreground"
            >
              10-minute focus reset
            </h2>
            <p className="text-xs text-muted-foreground">
              Urges peak and fade within ten minutes. Take a steady breath.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5">
            <Timer className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="font-mono text-xs font-semibold tabular-nums text-foreground">
              {formatTime(timeLeft)}
            </span>
            <button
              type="button"
              onClick={() => setIsRunning(!isRunning)}
              className="text-muted-foreground transition-colors hover:text-foreground"
              aria-label={isRunning ? "Pause timer" : "Start timer"}
            >
              {isRunning ? (
                <Pause className="h-3.5 w-3.5" />
              ) : (
                <Play className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* Mode Switcher */}
        {!showCompletion && (
          <div
            className="my-5 grid grid-cols-5 gap-1 rounded-xl border border-border bg-muted/40 p-1"
            role="tablist"
            aria-label="Reset techniques"
          >
            {modes.map((m) => {
              const Icon = m.icon;
              const isActive = activeMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveMode(m.id)}
                  className={[
                    "flex flex-col items-center justify-center gap-1 rounded-lg py-2 text-[11px] font-medium transition-colors sm:flex-row sm:gap-1.5",
                    isActive
                      ? "bg-foreground text-background shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  ].join(" ")}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="truncate">{m.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Breathing */}
        {!showCompletion && activeMode === "breathing" && (
          <div className="space-y-6 py-5 text-center">
            <div className="relative mx-auto flex h-44 w-44 items-center justify-center">
              <div
                className={[
                  "absolute inset-0 rounded-full border-2 transition-all duration-1000",
                  breathPhase === "Inhale"
                    ? "scale-105 border-emerald-500/60 bg-emerald-500/5"
                    : breathPhase === "Hold"
                    ? "scale-100 border-foreground/40 bg-muted/40"
                    : "scale-90 border-border bg-background",
                ].join(" ")}
              />
              <div className="relative z-10 space-y-1">
                <div className="font-display text-lg font-semibold text-foreground">
                  {breathPhase}
                </div>
                <div className="font-mono text-4xl font-semibold tabular-nums text-foreground">
                  {breathTimer}s
                </div>
                <span className="block text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                  {breathPhase === "Inhale"
                    ? "Inhale through nose"
                    : breathPhase === "Hold"
                    ? "Hold gently"
                    : "Exhale slowly"}
                </span>
              </div>
            </div>

            <div className="mx-auto max-w-md space-y-1">
              <p className="text-xs font-semibold text-foreground">
                4-7-8 vagus nerve rhythm
              </p>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Inhaling for 4s, holding for 7s, and exhaling for 8s slows your
                heart rate and helps dissolve acute cravings within 2–3 cycles.
              </p>
            </div>
          </div>
        )}

        {/* Cold Water */}
        {!showCompletion && activeMode === "cold_water" && (
          <div className="space-y-4 py-5 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-border bg-muted text-foreground">
              <Droplets className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-semibold text-foreground">
                Mammalian dive reflex reset
              </h3>
              <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-muted-foreground">
                Step away to a sink and splash cold water across your face and
                forehead 3–5 times.
              </p>
            </div>

            <div className="mx-auto max-w-md space-y-2 rounded-xl border border-border bg-muted/30 p-4 text-left text-xs">
              <p className="font-semibold text-foreground">Quick steps</p>
              <ul className="list-disc space-y-1 pl-4 text-muted-foreground">
                <li>Splash cold water across closed eyes and cheeks.</li>
                <li>Drink one tall glass of cold water slowly.</li>
                <li>Allow the adrenaline surge to settle before returning.</li>
              </ul>
            </div>
          </div>
        )}

        {/* Movement */}
        {!showCompletion && activeMode === "movement" && (
          <div className="space-y-4 py-4">
            <div>
              <h3 className="font-display text-base font-semibold text-foreground">
                Redirect physical restlessness
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Check off one or two quick resets to break the loop.
              </p>
            </div>

            <div className="space-y-2">
              {[
                { key: "pushups", label: "15 push-ups or wall presses" },
                {
                  key: "standUp",
                  label: "Step out of your room or study desk immediately",
                },
                {
                  key: "stretch",
                  label: "30-second neck, shoulder & chest stretch",
                },
                {
                  key: "walk",
                  label: "2-minute brisk walk down the hallway or stairs",
                },
              ].map((item) => (
                <label
                  key={item.key}
                  className="flex cursor-pointer items-center gap-3 rounded-xl border border-border bg-background/70 p-3.5 text-xs text-foreground transition-colors hover:bg-muted/40"
                >
                  <input
                    type="checkbox"
                    checked={exercises[item.key]}
                    onChange={(e) =>
                      setExercises({
                        ...exercises,
                        [item.key]: e.target.checked,
                      })
                    }
                    className="h-4 w-4 rounded border-border accent-foreground"
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Puzzle */}
        {!showCompletion && activeMode === "puzzle" && (
          <div className="space-y-4 py-5 text-center">
            <div>
              <h3 className="font-display text-base font-semibold text-foreground">
                Re-engage analytical focus
              </h3>
              <p className="mx-auto mt-1 max-w-sm text-xs text-muted-foreground">
                Solving a quick calculation shifts activity back to your
                prefrontal cortex and interrupts autopilot.
              </p>
            </div>

            <div className="inline-block rounded-xl border border-border bg-muted/40 px-6 py-4 font-mono text-2xl font-semibold tabular-nums text-foreground">
              {puzzleQ.a} + {puzzleQ.b} = ?
            </div>

            <div className="mx-auto flex max-w-xs justify-center gap-2">
              <input
                type="number"
                value={puzzleInput}
                onChange={(e) => setPuzzleInput(e.target.value)}
                placeholder="Answer"
                className="w-28 rounded-xl border border-border bg-background px-3 py-2 text-center text-sm text-foreground focus:border-foreground focus:outline-none"
              />
              <button
                type="button"
                onClick={handleCheckMath}
                className="rounded-xl bg-foreground px-4 py-2 text-xs font-medium text-background transition-opacity hover:opacity-90"
              >
                Check
              </button>
            </div>

            {puzzleSolved && (
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400 animate-fadeIn">
                <Check className="h-3.5 w-3.5" />
                <span>Correct — autopilot interrupted.</span>
              </div>
            )}
          </div>
        )}

        {/* Buddy Ping */}
        {!showCompletion && activeMode === "buddy" && (
          <div className="space-y-4 py-4">
            <div>
              <h3 className="font-display text-base font-semibold text-foreground">
                Send a discreet buddy ping
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                The pre-written note stays completely neutral and study-focused.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                Select friend
              </label>
              <select
                value={selectedFriend}
                onChange={(e) => setSelectedFriend(e.target.value)}
                className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-xs text-foreground focus:border-foreground focus:outline-none"
              >
                {friends.length > 0 ? (
                  friends.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.nickname} ({f.currentStreak}d streak)
                    </option>
                  ))
                ) : (
                  <option value="">No friends added yet</option>
                )}
              </select>
            </div>

            <div className="rounded-xl border border-border bg-muted/40 p-3.5 text-xs italic text-muted-foreground">
              &ldquo;Hey mate, taking a quick 10-minute study reset. Free for a
              2-minute chat or coffee?&rdquo;
            </div>

            <button
              type="button"
              onClick={handleSendBuddyPing}
              disabled={pingSent || !selectedFriend}
              className={[
                "inline-flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-xs font-medium transition-all",
                pingSent
                  ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                  : "bg-foreground text-background hover:opacity-90 disabled:opacity-50",
              ].join(" ")}
            >
              <Send className="h-3.5 w-3.5" />
              <span>{pingSent ? "Ping delivered" : "Send check-in ping"}</span>
            </button>
          </div>
        )}

        {/* Completion */}
        {showCompletion && (
          <div className="space-y-5 py-5 text-center animate-fadeIn">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="h-6 w-6" />
            </div>

            <div>
              <h3 className="font-display text-lg font-semibold text-foreground">
                How are you feeling now?
              </h3>
              <p className="mx-auto mt-1 max-w-sm text-xs text-muted-foreground">
                You rode out the peak and stayed on track.
              </p>
            </div>

            <div className="mx-auto max-w-md space-y-3 rounded-xl border border-border bg-muted/30 p-4 text-left">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-foreground">
                  Craving level now
                </span>
                <span className="font-medium text-emerald-600 dark:text-emerald-400">
                  {feelingAfter === 1
                    ? "1 · Dissipated"
                    : feelingAfter === 2
                    ? "2 · Much calmer"
                    : "3 · Manageable"}
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="3"
                value={feelingAfter}
                onChange={(e) => setFeelingAfter(parseInt(e.target.value, 10))}
                className="w-full accent-foreground"
              />
            </div>

            <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
              +2 virtual points will be added to your balance.
            </p>

            <button
              type="button"
              onClick={handleFinishSOS}
              className="mx-auto inline-flex w-full max-w-md items-center justify-center gap-2 rounded-full bg-foreground py-2.5 text-xs font-medium text-background transition-opacity hover:opacity-90"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Log reset &amp; continue</span>
            </button>
          </div>
        )}

        {/* Footer Actions */}
        {!showCompletion && (
          <div className="mt-5 flex items-center justify-between border-t border-border/70 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Cancel
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  SoundService.playCheckInSuccess();
                  triggerCelebration();
                  onLogSOSWin(
                    activeMode,
                    feelingBefore,
                    1,
                    "Quick Urge Victory logged directly"
                  );
                  onClose();
                }}
                className="rounded-full border border-border bg-background px-3.5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
              >
                Quick log
              </button>

              <button
                type="button"
                onClick={() => setShowCompletion(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-4 py-2 text-xs font-medium text-background transition-opacity hover:opacity-90"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>I overcame it</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
