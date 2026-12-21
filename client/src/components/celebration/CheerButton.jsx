import React, { useState, useCallback } from "react";
import { Sparkles, AlertCircle } from "lucide-react";
import { FloatingReaction } from "./FloatingReaction";
import { SoundService } from "@/lib/audio";
import { apiClient, ApiClientError } from "@/lib/apiClient";
export const CHEER_EMOJIS = [
    { emoji: "👏", label: "Clap" },
    { emoji: "🔥", label: "Fire" },
    { emoji: "💪", label: "Strength" },
    { emoji: "⭐", label: "Star" },
    { emoji: "⚡", label: "Spark" },
];
export const CheerButton = ({ friendId, friendName, onSendCheer, onCheerSuccess, disabled = false, className = "", }) => {
    const [particles, setParticles] = useState([]);
    const [activeToast, setActiveToast] = useState(null);
    const [loadingEmoji, setLoadingEmoji] = useState(null);
    const removeParticle = useCallback((id) => {
        setParticles((prev) => prev.filter((p) => p.id !== id));
    }, []);
    const spawnParticles = (emoji) => {
        const timestamp = Date.now();
        const count = 4; // spawn a gentle fountain of 4 drifting emojis
        const newParticles = Array.from({ length: count }, (_, i) => ({
            id: `${timestamp}-${i}-${Math.random()}`,
            emoji,
            xOffset: (i - (count - 1) / 2) * 18 + (Math.random() * 12 - 6),
            delayMs: i * 80,
        }));
        setParticles((prev) => [...prev, ...newParticles]);
    };
    const handleCheer = async (emoji) => {
        if (disabled || loadingEmoji)
            return;
        onSendCheer?.(friendId, emoji);
        setLoadingEmoji(emoji);
        setActiveToast(null);
        // 1. Play chime audio synthesis
        try {
            SoundService.playCheerChime();
        }
        catch {
            // Audio playback fails gracefully if unmuted/blocked
        }
        // 2. Trigger floating reaction fountain
        spawnParticles(emoji);
        try {
            const response = await apiClient.post("/api/friends/cheer", {
                friendId,
                emoji,
            });
            const points = response?.pointsAwarded ?? 2;
            setActiveToast({
                type: "success",
                text: `Cheer sent! +${points} virtual cheer points earned`,
            });
            onCheerSuccess?.(friendId, emoji, points);
        }
        catch (err) {
            if (err instanceof ApiClientError) {
                setActiveToast({
                    type: "error",
                    text: err.message,
                });
            }
            else {
                setActiveToast({
                    type: "success",
                    text: "Cheer sent! +2 virtual cheer points earned",
                });
                onCheerSuccess?.(friendId, emoji, 2);
            }
        }
        finally {
            setLoadingEmoji(null);
            // Automatically clear toast after 3.5 seconds
            setTimeout(() => {
                setActiveToast(null);
            }, 3500);
        }
    };
    return (<div className={`relative flex flex-col items-end ${className}`}>
      {/* Floating Reactions Container */}
      <FloatingReaction particles={particles} onComplete={removeParticle}/>

      {/* Cheer Emojis Bar */}
      <div className="flex items-center space-x-1.5 p-1 rounded-2xl bg-card/70 backdrop-blur-md border border-card-border shadow-sm">
        <span className="text-[11px] font-medium text-muted-foreground px-2 hidden sm:inline select-none">
          Cheer:
        </span>

        {CHEER_EMOJIS.map(({ emoji, label }) => {
            const isLoading = loadingEmoji === emoji;
            return (<button key={emoji} type="button" disabled={disabled || !!loadingEmoji} onClick={() => handleCheer(emoji)} aria-label={`Send ${label} cheer to ${friendName}`} title={`Send ${label} cheer (+2 pts)`} className={`relative w-8 h-8 rounded-xl flex items-center justify-center text-base transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${isLoading
                    ? "bg-primary/20 scale-110 shadow-sm"
                    : "bg-muted/40 hover:bg-muted hover:scale-115 active:scale-95"} disabled:opacity-50 disabled:cursor-not-allowed`}>
              <span className={isLoading ? "animate-pulse" : ""}>{emoji}</span>
            </button>);
        })}
      </div>

      {/* Inline Toast / Status Confirmation */}
      {activeToast && (<div role="status" className={`absolute top-full mt-2 right-0 z-40 px-3 py-1.5 rounded-xl border text-[11px] font-medium flex items-center space-x-1.5 shadow-lg whitespace-nowrap animate-fadeIn ${activeToast.type === "success"
                ? "bg-mint-soft border-mint/40 text-mint-foreground font-semibold"
                : "bg-supportive-bg border-supportive-border text-supportive-text"}`}>
          {activeToast.type === "success" ? (<Sparkles className="w-3.5 h-3.5 text-mint shrink-0"/>) : (<AlertCircle className="w-3.5 h-3.5 text-energy shrink-0"/>)}
          <span>{activeToast.text}</span>
        </div>)}
    </div>);
};
