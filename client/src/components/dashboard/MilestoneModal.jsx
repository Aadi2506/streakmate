import React, { useEffect, useRef } from "react";
import { X, Sparkles, Share2, Check } from "lucide-react";
import { triggerCelebration } from "@/lib/confetti";
import { SoundService } from "@/lib/audio";
const MILESTONE_DETAILS = {
    3: {
        title: "The Spark Is Lit!",
        badge: "🔥",
        subtitle: "72-Hour Breakthrough",
        description: "You've conquered the hardest 72 hours. The initial craving surge is broken!",
        defaultBonus: 25,
        neuroscienceTip: "Neuroscience insight: Receptor down-regulation begins leveling off after the first 72 hours of unbroken focus.",
    },
    7: {
        title: "One Whole Week!",
        badge: "👑",
        subtitle: "7-Day Milestone Vanguard",
        description: "First major habit loop rewired. Seven consecutive days of self-trust and dedication.",
        defaultBonus: 50,
        neuroscienceTip: "Neuroscience insight: DeltaFosB protein levels in your nucleus accumbens are noticeably receding, clearing brain fog.",
    },
    14: {
        title: "Two Weeks Unstoppable!",
        badge: "💎",
        subtitle: "14-Day Emerald Beacon",
        description: "Two full weeks clean! Your attention span and morning energy are noticeably rising.",
        defaultBonus: 100,
        neuroscienceTip: "Neuroscience insight: Dopamine baseline sensitivity begins recalibrating toward natural everyday rewards like deep studying and exercise.",
    },
    30: {
        title: "One Full Month!",
        badge: "⚡",
        subtitle: "30-Day Electric Master",
        description: "A monument of consistency. You have completely rewritten your daily nighttime and study habits.",
        defaultBonus: 200,
        neuroscienceTip: "Neuroscience insight: Prefrontal cortex grey matter connectivity strengthens significantly around Day 30, making urge-resistance effortless.",
    },
    60: {
        title: "60 Days of Supernova Mastery!",
        badge: "💖",
        subtitle: "60-Day Supernova",
        description: "Two full months of unwavering discipline. Your peers notice the calm, unshakable focus you carry.",
        defaultBonus: 350,
        neuroscienceTip: "Neuroscience insight: Neural habit consolidation is 90% anchored. Automatic avoidance of old compulsive triggers is now your default.",
    },
    90: {
        title: "Cosmic Legend Achieved!",
        badge: "🌈",
        subtitle: "90-Day Full Reset",
        description: "The golden milestone. Total habit liberation, reclaimed mental horsepower, and absolute self-mastery.",
        defaultBonus: 500,
        neuroscienceTip: "Neuroscience insight: Complete receptor reset achieved. You have literally built a new cognitive architecture.",
    },
};
export const MilestoneModal = ({ days, onClose, bonusPoints }) => {
    const previouslyFocusedRef = useRef(null);
    const milestone = MILESTONE_DETAILS[days] || {
        title: `${days} Days Milestone!`,
        badge: "⭐",
        subtitle: "Milestone Achieved",
        description: `Tremendous achievement! You have reached ${days} continuous days of commitment.`,
        defaultBonus: days * 5,
        neuroscienceTip: "Consistent daily actions compound quietly into lifetime transformations.",
    };
    const pointsAwarded = bonusPoints ?? milestone.defaultBonus;
    // Trigger celebration effects on mount and setup accessibility listeners
    useEffect(() => {
        previouslyFocusedRef.current = document.activeElement;
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        triggerCelebration();
        try {
            SoundService.playMilestoneFanfare();
        }
        catch {
            // Audio fails gracefully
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
    }, [days, onClose]);
    return (<div role="dialog" aria-modal="true" aria-labelledby="milestone-title" className="fixed inset-0 z-50 bg-background/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-fadeIn" onClick={(e) => {
            if (e.target === e.currentTarget)
                onClose();
        }}>
      <div tabIndex={-1} className="w-full max-w-lg glass-panel bg-card/95 border border-card-border rounded-3xl p-6 sm:p-8 shadow-2xl relative text-center overflow-hidden max-h-[90vh] overflow-y-auto focus-visible:outline-none">
        {/* Glow backdrop */}
        <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-64 h-64 bg-primary/20 rounded-full blur-3xl pointer-events-none"/>
        <div className="absolute -bottom-20 left-1/2 -translate-x-1/2 w-64 h-64 bg-mint/20 rounded-full blur-3xl pointer-events-none"/>

        {/* Close Button */}
        <button type="button" onClick={onClose} className="absolute top-5 right-5 text-muted-foreground hover:text-foreground p-1.5 rounded-xl bg-muted/50 hover:bg-muted transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" aria-label="Close milestone dialog">
          <X className="w-4 h-4"/>
        </button>

        {/* Bouncing Badge Icon */}
        <div className="relative mx-auto my-3 w-28 h-28 flex items-center justify-center" aria-hidden="true">
          <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-primary/20 via-mint/20 to-energy/30 animate-badge-pulse blur-md"/>
          <div className="relative w-24 h-24 rounded-full glass-panel bg-card/90 border-2 border-primary/40 flex items-center justify-center text-5xl shadow-xl animate-bounce">
            {milestone.badge}
          </div>
        </div>

        {/* Milestone Subtitle Tag */}
        <div className="inline-flex items-center space-x-1.5 px-3.5 py-1 rounded-full bg-primary/15 text-primary border border-primary/30 text-xs font-semibold mb-2">
          <Sparkles className="w-3.5 h-3.5"/>
          <span>{milestone.subtitle}</span>
        </div>

        {/* Congratulatory Title */}
        <h2 id="milestone-title" className="text-2xl sm:text-3xl font-display font-extrabold text-foreground tracking-tight">
          {milestone.title}
        </h2>

        {/* Description */}
        <p className="text-sm text-muted-foreground mt-2 max-w-md mx-auto leading-relaxed">
          {milestone.description}
        </p>

        {/* Bonus Points Notification Card */}
        <div className="my-5 p-4 rounded-2xl bg-mint/10 border border-mint/30 flex items-center justify-between text-left">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-mint/20 text-mint flex items-center justify-center font-bold text-lg" aria-hidden="true">
              ✨
            </div>
            <div>
              <div className="text-xs font-semibold text-mint uppercase tracking-wider">
                Milestone Bonus Awarded
              </div>
              <div className="text-sm font-bold text-foreground">
                +{pointsAwarded} Virtual Reward Points
              </div>
            </div>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full bg-mint text-mint-foreground font-bold">
            Claimed
          </span>
        </div>

        {/* Neuroscience Reflection Note */}
        <div className="p-3.5 rounded-2xl bg-muted/60 border border-border text-xs text-muted-foreground text-left leading-relaxed">
          <p className="font-semibold text-foreground mb-0.5">🧠 Neuroscience Reflection</p>
          <p>{milestone.neuroscienceTip}</p>
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <button type="button" onClick={() => {
            if (typeof navigator !== "undefined" && navigator.clipboard) {
                navigator.clipboard.writeText(`🎉 I just reached a ${days}-day streak milestone on StreakMates! Keeping my focus clean and building real momentum.`);
                alert("Copied congratulatory milestone message to clipboard!");
            }
        }} className="flex-1 py-3 rounded-2xl bg-muted hover:bg-muted/80 text-foreground font-semibold text-xs transition flex items-center justify-center space-x-2 border border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
            <Share2 className="w-4 h-4"/>
            <span>Share Achievement</span>
          </button>

          <button type="button" onClick={onClose} className="flex-1 py-3 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs transition shadow-lg shadow-primary/25 flex items-center justify-center space-x-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
            <Check className="w-4 h-4"/>
            <span>Celebrate & Continue</span>
          </button>
        </div>
      </div>
    </div>);
};
