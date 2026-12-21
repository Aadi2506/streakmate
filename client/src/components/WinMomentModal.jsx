import React, { useEffect, useRef } from "react";
import { Sparkles, RotateCcw, Send, X, HeartHandshake, Coins, Target, CheckCircle2, Printer, } from "lucide-react";
import { triggerCelebration } from "@/lib/confetti";
import { SoundService } from "@/lib/audio";
export const WinMomentModal = ({ challenge, currentUsername, onClose, onViewReport, onRematch, onSendWellPlayed, }) => {
    const isWinner = challenge.winnerNickname === currentUsername;
    const isDraw = challenge.status === "draw" || !challenge.winnerNickname;
    const pool = challenge.stakePoints * 2;
    const isCreator = challenge.creatorNickname === currentUsername;
    const myCheckIns = isCreator ? challenge.creatorCheckIns : challenge.opponentCheckIns;
    const opponentName = isCreator ? challenge.opponentNickname : challenge.creatorNickname;
    const myOnTrackDays = myCheckIns.filter((c) => c.status === "on_track").length;
    const totalDays = challenge.durationDays;
    const previouslyFocusedRef = useRef(null);
    useEffect(() => {
        previouslyFocusedRef.current = document.activeElement;
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        if (isWinner) {
            triggerCelebration();
            try {
                SoundService.playMilestoneFanfare();
            }
            catch {
                // audio playback fallback
            }
        }
        else {
            try {
                SoundService.playCheerChime();
            }
            catch {
                // audio fallback
            }
        }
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
    }, [isWinner, onClose]);
    return (<div role="dialog" aria-modal="true" aria-labelledby="win-moment-title" className="fixed inset-0 z-50 bg-background/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-fadeIn" onClick={(e) => {
            if (e.target === e.currentTarget)
                onClose();
        }}>
      <div className="w-full max-w-lg glass-panel bg-card border border-card-border rounded-3xl p-6 sm:p-8 shadow-2xl relative text-center overflow-hidden my-auto max-h-[90vh] overflow-y-auto">
        {/* Atmospheric Glow Tokens */}
        <div className={`absolute -top-16 -right-16 w-56 h-56 rounded-full blur-3xl pointer-events-none ${isWinner ? "bg-energy/20" : isDraw ? "bg-cyan-highlight/15" : "bg-primary/15"}`}/>
        <div className={`absolute -bottom-16 -left-16 w-56 h-56 rounded-full blur-3xl pointer-events-none ${isWinner ? "bg-mint/20" : isDraw ? "bg-primary/15" : "bg-mint/15"}`}/>

        {/* Close Button */}
        <button type="button" onClick={onClose} aria-label="Close win moment dialog" className="absolute top-5 right-5 text-muted-foreground hover:text-foreground p-1.5 rounded-xl bg-muted/60 hover:bg-muted transition cursor-pointer z-20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
          <X className="w-4 h-4"/>
        </button>

        {/* OUTCOME 1: WINNER SCREEN */}
        {isWinner && (<div className="space-y-6 relative z-10">
            {/* Animated Trophy with Glow Token */}
            <div className="relative mx-auto w-24 h-24 flex items-center justify-center">
              <div className="absolute inset-0 rounded-3xl bg-energy/20 glow-energy animate-pulse-slow"/>
              <div className="relative w-20 h-20 rounded-3xl bg-gradient-to-br from-amber-400 to-energy border-2 border-energy/50 text-white flex items-center justify-center text-4xl shadow-xl">
                🏆
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-energy/15 text-energy border border-energy/30 text-xs font-display font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5"/>
                <span>Accountability Duel Champion</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-foreground">
                Victory Claimed!
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground max-w-sm mx-auto leading-relaxed">
                Phenomenal habit discipline throughout the {challenge.durationDays}-day duel with{" "}
                <strong className="text-foreground">{opponentName}</strong>.
              </p>
            </div>

            {/* Reward Points & Clean Days Grid */}
            <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
              <div className="bg-card/90 p-4 rounded-2xl border border-card-border text-center shadow-sm">
                <div className="text-xs text-muted-foreground font-medium">Virtual Escrow Won</div>
                <div className="text-2xl font-display font-black text-energy mt-0.5 flex items-center justify-center space-x-1">
                  <Coins className="w-5 h-5 text-energy"/>
                  <span>+{pool} pts</span>
                </div>
                <div className="text-[10px] text-mint font-bold mt-0.5">
                  (Net +{challenge.stakePoints} points claim)
                </div>
              </div>

              <div className="bg-card/90 p-4 rounded-2xl border border-card-border text-center shadow-sm">
                <div className="text-xs text-muted-foreground font-medium">Clean Target Met</div>
                <div className="text-2xl font-display font-black text-mint mt-0.5">
                  {myOnTrackDays} / {totalDays}
                </div>
                <div className="text-[10px] text-muted-foreground font-medium mt-0.5">
                  {Math.round((myOnTrackDays / totalDays) * 100)}% Consistency
                </div>
              </div>
            </div>

            {/* Duel Champion Badge Unlocked */}
            <div className="p-3.5 rounded-2xl bg-energy/10 border border-energy/30 flex items-center justify-center space-x-3 text-xs text-foreground font-medium">
              <span className="text-2xl">🎖️</span>
              <div className="text-left">
                <div className="font-display font-bold text-energy">
                  Badge Unlocked: "Duel Champion"
                </div>
                <div className="text-[11px] text-muted-foreground">
                  Awarded for winning a verified peer accountability challenge.
                </div>
              </div>
            </div>

            {/* Actions Grid */}
            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <button onClick={() => onSendWellPlayed(opponentName)} className="py-2.5 px-3 rounded-2xl bg-muted hover:bg-muted/80 text-foreground text-xs font-display font-bold flex items-center justify-center space-x-1.5 transition border border-border cursor-pointer">
                <Send className="w-3.5 h-3.5 text-primary"/>
                <span>Send 'Well Played'</span>
              </button>

              <button onClick={() => onViewReport(challenge)} className="py-2.5 px-3 rounded-2xl bg-card hover:bg-muted text-foreground text-xs font-display font-bold flex items-center justify-center space-x-1.5 transition border border-card-border shadow-sm cursor-pointer">
                <Printer className="w-3.5 h-3.5 text-mint"/>
                <span>Printable PDF Report</span>
              </button>

              <button onClick={() => onRematch(challenge)} className="col-span-2 py-3 rounded-2xl bg-primary hover:opacity-95 text-primary-foreground text-xs font-display font-extrabold flex items-center justify-center space-x-2 shadow-lg shadow-primary/25 transition cursor-pointer">
                <RotateCcw className="w-4 h-4"/>
                <span>Start a Friendly Rematch</span>
              </button>
            </div>
          </div>)}

        {/* OUTCOME 2: RUNNER-UP SCREEN ("Good effort!", NO RED) */}
        {!isWinner && !isDraw && (<div className="space-y-6 relative z-10">
            <div className="w-20 h-20 rounded-3xl bg-supportive-bg border border-supportive-border text-supportive-text mx-auto flex items-center justify-center text-4xl shadow-sm">
              🌱
            </div>

            <div className="space-y-1.5">
              <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-supportive-bg text-supportive-text border border-supportive-border text-xs font-display font-semibold">
                <HeartHandshake className="w-3.5 h-3.5"/>
                <span>Accountability Growth</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-foreground">
                Good effort!
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1 max-w-sm mx-auto leading-relaxed">
                You both showed great discipline and kept {myOnTrackDays} clean days. Rematch
                anytime!
              </p>
            </div>

            {/* What Went Well Card */}
            <div className="bg-card/90 p-4 sm:p-5 rounded-2xl border border-card-border text-left space-y-2.5 shadow-sm">
              <div className="text-xs font-display font-bold text-foreground flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-mint"/>
                <span>What went well:</span>
              </div>
              <ul className="text-xs text-muted-foreground space-y-1.5 list-disc pl-5">
                <li>
                  You sustained <strong>{myOnTrackDays} clean days</strong> across the {totalDays}
                  -day challenge.
                </li>
                <li>
                  Preserved accountability with <strong>{opponentName}</strong> with full honesty.
                </li>
                <li>
                  Every clean day strengthened your focus and formed new neural habit pathways.
                </li>
              </ul>
            </div>

            {/* Encouraging Campus Tip */}
            <div className="p-3.5 rounded-2xl bg-supportive-bg border border-supportive-border text-xs text-supportive-text text-left flex items-start space-x-2.5">
              <Target className="w-4 h-4 text-primary shrink-0 mt-0.5"/>
              <div className="leading-relaxed">
                <strong>Growth Mindset:</strong> Consistency isn&apos;t about perfection—it&apos;s
                about quickly resetting. Challenge your study buddy to a rematch whenever
                you&apos;re ready!
              </div>
            </div>

            {/* Buttons */}
            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <button onClick={() => onViewReport(challenge)} className="py-2.5 px-3 rounded-2xl bg-muted hover:bg-muted/80 text-foreground text-xs font-display font-bold flex items-center justify-center space-x-1.5 transition border border-border cursor-pointer">
                <Printer className="w-3.5 h-3.5 text-mint"/>
                <span>Printable PDF Report</span>
              </button>

              <button onClick={() => onRematch(challenge)} className="py-2.5 px-3 rounded-2xl bg-primary hover:opacity-95 text-primary-foreground text-xs font-display font-extrabold flex items-center justify-center space-x-1.5 shadow-md shadow-primary/25 transition cursor-pointer">
                <RotateCcw className="w-3.5 h-3.5"/>
                <span>Start Rematch</span>
              </button>
            </div>
          </div>)}

        {/* OUTCOME 3: DRAW SCREEN */}
        {isDraw && (<div className="space-y-6 relative z-10">
            <div className="w-20 h-20 rounded-3xl bg-cyan-highlight/15 border border-cyan-highlight/30 text-cyan-highlight mx-auto flex items-center justify-center text-4xl shadow-sm">
              🤝
            </div>

            <div className="space-y-1.5">
              <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-cyan-highlight/15 text-cyan-highlight border border-cyan-highlight/30 text-xs font-display font-bold uppercase tracking-wider">
                <span>Equal Match</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-foreground">
                Both Stayed Strong!
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1 max-w-sm mx-auto leading-relaxed">
                A hard-fought tie! Both you and <strong>{opponentName}</strong> demonstrated equal
                habit discipline and stamina.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-card border border-card-border text-xs text-foreground space-y-1.5 shadow-sm">
              <p className="font-display font-bold text-mint flex items-center justify-center space-x-1.5">
                <CheckCircle2 className="w-4 h-4"/>
                <span>
                  Stakes refunded (+{challenge.stakePoints} virtual points returned to both).
                </span>
              </p>
              <p className="text-muted-foreground text-[11px]">
                Both players unlocked the "Equal Match" badge for mutual determination.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <button onClick={() => onViewReport(challenge)} className="py-2.5 px-3 rounded-2xl bg-muted hover:bg-muted/80 text-foreground text-xs font-display font-bold flex items-center justify-center space-x-1.5 transition border border-border cursor-pointer">
                <Printer className="w-3.5 h-3.5 text-mint"/>
                <span>Printable PDF Report</span>
              </button>

              <button onClick={() => onRematch(challenge)} className="py-2.5 px-3 rounded-2xl bg-primary hover:opacity-95 text-primary-foreground text-xs font-display font-extrabold flex items-center justify-center space-x-1.5 shadow-md shadow-primary/25 transition cursor-pointer">
                <RotateCcw className="w-3.5 h-3.5"/>
                <span>Rematch (Tie-breaker)</span>
              </button>
            </div>
          </div>)}
      </div>
    </div>);
};
