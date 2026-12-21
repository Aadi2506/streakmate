import React, { useState, useContext, useEffect, useRef } from "react";
import { X, CheckCircle2, HeartHandshake, Sparkles, Shield, RotateCcw, Activity, } from "lucide-react";
import { triggerCelebration } from "@/lib/confetti";
import { SoundService } from "@/lib/audio";
import { isMilestoneReached } from "@/lib/streakLevels";
import { MilestoneModal } from "@/components/dashboard/MilestoneModal";
import { AppContext } from "@/context/AppContext";
const MOODS = [
    { id: "calm", label: "Calm & Grounded", emoji: "😌" },
    { id: "energized", label: "Energized & Sharp", emoji: "⚡" },
    { id: "peaceful", label: "Peaceful & Present", emoji: "🧘" },
    { id: "confident", label: "Confident & Strong", emoji: "💪" },
    { id: "tired", label: "Tired but Disciplined", emoji: "🥱" },
    { id: "stressed", label: "Stressed but Persevering", emoji: "😣" },
];
const TRIGGER_TAGS = [
    "Late-night phone in bed",
    "Hostel / Room alone",
    "Study procrastination",
    "Exam stress / Placement worry",
    "Social media scrolling",
    "Boredom / No clear routine",
    "Fatigue / Late night study",
];
export const CheckInModal = ({ onClose, onCheckIn, currentStreak: propStreak, totalCleanDays: propCleanDays, onOpenSOS, }) => {
    const appSession = useContext(AppContext);
    const currentStreak = propStreak ?? appSession?.streak.currentStreak ?? 0;
    const totalCleanDays = propCleanDays ?? appSession?.streak.totalCleanDays ?? 0;
    const handleOpenSOS = onOpenSOS || appSession?.openSOS;
    const [selectedStatus, setSelectedStatus] = useState(null);
    const [mood, setMood] = useState("calm");
    const [selectedTriggers, setSelectedTriggers] = useState([]);
    const [privateNote, setPrivateNote] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [milestoneToCelebrate, setMilestoneToCelebrate] = useState(null);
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
            if (previouslyFocusedRef.current && typeof previouslyFocusedRef.current.focus === "function") {
                previouslyFocusedRef.current.focus();
            }
        };
    }, [onClose]);
    const toggleTrigger = (tag) => {
        if (selectedTriggers.includes(tag)) {
            setSelectedTriggers(selectedTriggers.filter((t) => t !== tag));
        }
        else {
            setSelectedTriggers([...selectedTriggers, tag]);
        }
    };
    const handleConfirmOnTrack = async () => {
        setSubmitting(true);
        try {
            // 1. Play soft chime and confetti
            SoundService.playCheckInSuccess();
            triggerCelebration();
            // 2. Submit checkin
            await onCheckIn("on_track", mood, selectedTriggers, privateNote);
            // 3. Milestone Check: if resulting streak hits a milestone, trigger MilestoneModal
            const resultingStreak = currentStreak + 1;
            if (isMilestoneReached(resultingStreak)) {
                setMilestoneToCelebrate(resultingStreak);
            }
            else {
                onClose();
            }
        }
        catch {
            onClose();
        }
        finally {
            setSubmitting(false);
        }
    };
    const handleConfirmSlippedStartAgain = async () => {
        setSubmitting(true);
        try {
            await onCheckIn("slipped", mood, selectedTriggers, privateNote);
            onClose();
        }
        catch {
            onClose();
        }
        finally {
            setSubmitting(false);
        }
    };
    const handleConfirmSlippedAndOpenSOS = async () => {
        setSubmitting(true);
        try {
            await onCheckIn("slipped", mood, selectedTriggers, privateNote);
            onClose();
            if (handleOpenSOS) {
                handleOpenSOS();
            }
        }
        catch {
            onClose();
        }
        finally {
            setSubmitting(false);
        }
    };
    // If milestone modal triggered
    if (milestoneToCelebrate !== null) {
        return <MilestoneModal days={milestoneToCelebrate} onClose={onClose}/>;
    }
    return (<div role="dialog" aria-modal="true" aria-labelledby="checkin-modal-title" className="fixed inset-0 z-50 bg-background/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-fadeIn" onClick={(e) => {
            if (e.target === e.currentTarget)
                onClose();
        }}>
      <div className="w-full max-w-lg glass-panel bg-card/95 border border-card-border rounded-3xl p-6 sm:p-7 shadow-2xl relative max-h-[90vh] overflow-y-auto text-left">
        {/* Close Button */}
        <button type="button" onClick={onClose} className="absolute top-5 right-5 text-muted-foreground hover:text-foreground p-1.5 rounded-xl bg-muted/50 hover:bg-muted transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" aria-label="Close check-in dialog">
          <X className="w-4 h-4"/>
        </button>

        {/* Modal Header */}
        <div className="mb-6">
          <div className="flex items-center space-x-2 text-xs font-semibold text-mint uppercase tracking-wider">
            <Shield className="w-4 h-4"/>
            <span>Honest Daily Check-in</span>
          </div>
          <h2 id="checkin-modal-title" className="text-xl sm:text-2xl font-display font-extrabold text-foreground mt-1">
            How was your day?
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            Check in honestly. Every check-in builds self-awareness and self-trust.
          </p>
        </div>

        {/* STEP 1: Status Choice */}
        {selectedStatus === null && (<div className="space-y-3.5">
            {/* On-Track Option */}
            <button type="button" onClick={() => setSelectedStatus("on_track")} className="w-full p-5 rounded-2xl glass-panel bg-mint/10 border border-mint/40 hover:border-mint hover:bg-mint/15 transition flex items-center space-x-4 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint">
              <div className="w-12 h-12 rounded-2xl bg-mint/20 text-mint flex items-center justify-center text-xl group-hover:scale-105 transition flex-shrink-0">
                <CheckCircle2 className="w-6 h-6"/>
              </div>
              <div>
                <div className="font-bold text-foreground text-base flex items-center space-x-2">
                  <span>I Stayed On Track</span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-mint text-mint-foreground font-bold">
                    +5 Virtual Points
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                  I honored my focus commitment today and kept my streak moving forward.
                </p>
              </div>
            </button>

            {/* Slipped Option (Kind, No Red, Supportive) */}
            <button type="button" onClick={() => setSelectedStatus("slipped")} className="w-full p-5 rounded-2xl bg-supportive-bg border border-supportive-border hover:border-supportive-border/80 transition flex items-center space-x-4 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
              <div className="w-12 h-12 rounded-2xl bg-supportive-border/60 text-supportive-text flex items-center justify-center text-xl group-hover:scale-105 transition flex-shrink-0">
                <HeartHandshake className="w-6 h-6"/>
              </div>
              <div>
                <div className="font-bold text-supportive-text text-base">I Had a Slip</div>
                <p className="text-xs text-supportive-text/80 mt-1 leading-relaxed">
                  No shame, no guilt. Slips are learning moments. Let's reset kindly.
                </p>
              </div>
            </button>
          </div>)}

        {/* STEP 2A: On-Track Flow */}
        {selectedStatus === "on_track" && (<div className="space-y-5 animate-fadeIn">
            {/* Cheerful Banner */}
            <div className="p-4 rounded-2xl bg-mint/15 border border-mint/35 flex items-center space-x-3 text-mint text-xs">
              <Sparkles className="w-5 h-5 flex-shrink-0 text-mint"/>
              <span className="font-medium">
                Awesome focus! Confirming this will advance your streak to{" "}
                <strong className="font-bold tabular-nums text-foreground">
                  {currentStreak + 1} days
                </strong>{" "}
                and add +5 points.
              </span>
            </div>

            {/* Mood Selector Emoji Pills */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-foreground">
                How are you feeling today?
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {MOODS.map((m) => (<button key={m.id} type="button" onClick={() => setMood(m.id)} className={`p-2.5 rounded-xl border text-left text-xs transition flex items-center space-x-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint ${mood === m.id
                    ? "border-mint bg-mint/20 text-foreground font-semibold shadow-sm"
                    : "border-border bg-card/60 text-muted-foreground hover:bg-muted/70"}`}>
                    <span className="text-base">{m.emoji}</span>
                    <span className="truncate">{m.label.split(" ")[0]}</span>
                  </button>))}
              </div>
            </div>

            {/* Optional Reflection Note */}
            <div className="space-y-1.5">
              <label htmlFor="checkin-ontrack-note" className="text-xs font-semibold text-foreground">
                Optional Reflection Note (Private)
              </label>
              <input id="checkin-ontrack-note" type="text" value={privateNote} onChange={(e) => setPrivateNote(e.target.value)} placeholder="e.g. Worked out in evening, finished coding module on time" className="w-full bg-muted/40 border border-border rounded-xl px-3.5 py-2.5 text-xs text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-mint focus:border-mint"/>
            </div>

            {/* Confirmation Buttons */}
            <div className="flex space-x-3 pt-2">
              <button type="button" onClick={() => setSelectedStatus(null)} disabled={submitting} className="px-4 py-2.5 rounded-xl bg-muted hover:bg-muted/80 text-foreground text-xs font-semibold transition border border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                Back
              </button>
              <button type="button" onClick={handleConfirmOnTrack} disabled={submitting} className="flex-1 py-2.5 rounded-xl bg-mint hover:bg-mint/90 text-mint-foreground font-bold text-xs shadow-lg shadow-mint/20 transition flex items-center justify-center space-x-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint focus-visible:ring-offset-2">
                <CheckCircle2 className="w-4 h-4"/>
                <span>{submitting ? "Confirming..." : "Confirm On Track (+5 Points)"}</span>
              </button>
            </div>
          </div>)}

        {/* STEP 2B: Kind Supportive Slip Flow */}
        {selectedStatus === "slipped" && (<div className="space-y-4 animate-fadeIn">
            {/* Supportive Card */}
            <div className="p-4 rounded-2xl bg-supportive-bg border border-supportive-border text-supportive-text text-xs leading-relaxed space-y-2">
              <div className="font-bold flex items-center space-x-2 text-sm text-supportive-text">
                <HeartHandshake className="w-5 h-5 flex-shrink-0"/>
                <span>Every restart counts. You are still building momentum.</span>
              </div>
              <p>
                You've already accomplished{" "}
                <strong className="font-bold tabular-nums underline">
                  {totalCleanDays} total clean days
                </strong>
                . Slips are not failures; they are valuable learning moments on your neural rewire
                journey.
              </p>
            </div>

            {/* Trigger Tag Identification */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-foreground">
                What situation triggered the urge? (Helps spot risky patterns)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {TRIGGER_TAGS.map((tag) => {
                const selected = selectedTriggers.includes(tag);
                return (<button key={tag} type="button" onClick={() => toggleTrigger(tag)} className={`px-2.5 py-1.5 rounded-lg text-xs transition border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${selected
                        ? "border-supportive-text bg-supportive-bg text-supportive-text font-semibold"
                        : "border-border bg-card/60 text-muted-foreground hover:bg-muted/60"}`}>
                      {tag}
                    </button>);
            })}
              </div>
            </div>

            {/* Optional Reflection Note */}
            <div className="space-y-1.5">
              <label htmlFor="checkin-slipped-note" className="text-xs font-semibold text-foreground">
                Kind Note to Self (Private)
              </label>
              <input id="checkin-slipped-note" type="text" value={privateNote} onChange={(e) => setPrivateNote(e.target.value)} placeholder="What gentle adjustment can I make tomorrow evening?" className="w-full bg-muted/40 border border-border rounded-xl px-3.5 py-2.5 text-xs text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-supportive-border"/>
            </div>

            {/* One-Tap Action Buttons */}
            <div className="pt-2 space-y-2.5">
              <div className="flex flex-col sm:flex-row gap-2.5">
                {/* One-tap Start Again Today */}
                <button type="button" onClick={handleConfirmSlippedStartAgain} disabled={submitting} className="flex-1 py-3 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs transition shadow-md shadow-primary/20 flex items-center justify-center space-x-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
                  <RotateCcw className="w-4 h-4"/>
                  <span>{submitting ? "Resetting..." : "Start Again Today"}</span>
                </button>

                {/* One-tap 10-Min SOS Reset */}
                <button type="button" onClick={handleConfirmSlippedAndOpenSOS} disabled={submitting} className="flex-1 py-3 rounded-2xl bg-energy/15 border border-energy/40 hover:bg-energy/25 text-energy font-bold text-xs transition flex items-center justify-center space-x-2 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-energy focus-visible:ring-offset-2">
                  <Activity className="w-4 h-4 animate-pulse"/>
                  <span>10-Min SOS Reset</span>
                </button>
              </div>

              <div className="flex justify-center">
                <button type="button" onClick={() => setSelectedStatus(null)} disabled={submitting} className="text-xs text-muted-foreground hover:text-foreground transition py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg px-2">
                  Back to choices
                </button>
              </div>
            </div>
          </div>)}
      </div>
    </div>);
};
