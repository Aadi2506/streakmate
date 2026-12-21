export function getStreakLevel(days) {
    const safeDays = Math.max(0, Math.floor(days));
    if (safeDays >= 90) {
        return {
            tier: 6,
            name: "Cosmic Legend",
            badge: "🌈",
            colorName: "rainbow",
            textColor: "text-pink-highlight",
            bgColor: "bg-gradient-to-r from-pink-highlight/20 via-purple-500/20 to-cyan-highlight/20",
            borderColor: "border-pink-highlight/50",
            gradientClass: "animate-rainbow text-transparent bg-clip-text",
            glowClass: "glow-primary",
            nextMilestone: 100,
            daysToNextMilestone: Math.max(0, 100 - safeDays),
            progressPercent: Math.min(100, ((safeDays - 90) / 10) * 100),
            isRainbow: true,
        };
    }
    if (safeDays >= 60) {
        const nextMilestone = 90;
        return {
            tier: 5,
            name: "Supernova",
            badge: "💖",
            colorName: "magenta",
            textColor: "text-pink-highlight",
            bgColor: "bg-pink-highlight/15",
            borderColor: "border-pink-highlight/40",
            gradientClass: "bg-gradient-to-r from-pink-highlight to-purple-500",
            glowClass: "glow-primary",
            nextMilestone,
            daysToNextMilestone: nextMilestone - safeDays,
            progressPercent: Math.round(((safeDays - 60) / 30) * 100),
            isRainbow: false,
        };
    }
    if (safeDays >= 30) {
        const nextMilestone = 60;
        return {
            tier: 4,
            name: "Electric Master",
            badge: "⚡",
            colorName: "violet",
            textColor: "text-primary",
            bgColor: "bg-primary/15",
            borderColor: "border-primary/40",
            gradientClass: "bg-gradient-to-r from-violet-600 to-indigo-500",
            glowClass: "glow-primary",
            nextMilestone,
            daysToNextMilestone: nextMilestone - safeDays,
            progressPercent: Math.round(((safeDays - 30) / 30) * 100),
            isRainbow: false,
        };
    }
    if (safeDays >= 14) {
        const nextMilestone = 30;
        return {
            tier: 3,
            name: "Emerald Beacon",
            badge: "💎",
            colorName: "mint-cyan",
            textColor: "text-mint",
            bgColor: "bg-mint/15",
            borderColor: "border-mint/40",
            gradientClass: "bg-gradient-to-r from-emerald-500 to-cyan-500",
            glowClass: "glow-mint",
            nextMilestone,
            daysToNextMilestone: nextMilestone - safeDays,
            progressPercent: Math.round(((safeDays - 14) / 16) * 100),
            isRainbow: false,
        };
    }
    if (safeDays >= 7) {
        const nextMilestone = 14;
        return {
            tier: 2,
            name: "Golden Vanguard",
            badge: "👑",
            colorName: "gold",
            textColor: "text-amber-400",
            bgColor: "bg-amber-400/15",
            borderColor: "border-amber-400/40",
            gradientClass: "bg-gradient-to-r from-amber-500 to-yellow-400",
            glowClass: "glow-energy",
            nextMilestone,
            daysToNextMilestone: nextMilestone - safeDays,
            progressPercent: Math.round(((safeDays - 7) / 7) * 100),
            isRainbow: false,
        };
    }
    // 0 - 6 days
    const nextMilestone = 7;
    return {
        tier: 1,
        name: "Rising Spark",
        badge: "🔥",
        colorName: "orange",
        textColor: "text-energy",
        bgColor: "bg-energy/15",
        borderColor: "border-energy/40",
        gradientClass: "bg-gradient-to-r from-[#FF7A18] to-[#FFB800]",
        glowClass: "glow-energy",
        nextMilestone,
        daysToNextMilestone: Math.max(1, nextMilestone - safeDays),
        progressPercent: Math.round((safeDays / 7) * 100),
        isRainbow: false,
    };
}
export const MILESTONES = [3, 7, 14, 30, 60, 90];
export function isMilestoneReached(days) {
    return MILESTONES.includes(days);
}
