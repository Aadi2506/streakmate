export const AVATAR_PRESETS = [
    {
        key: "default",
        emoji: "🐺",
        label: "Wolf",
        bgGradient: "from-emerald-500/20 to-teal-600/20",
        borderColor: "border-emerald-500/40 hover:border-emerald-400",
        glowColor: "shadow-emerald-500/20",
    },
    {
        key: "shield",
        emoji: "🛡️",
        label: "Shield",
        bgGradient: "from-blue-500/20 to-indigo-600/20",
        borderColor: "border-blue-500/40 hover:border-blue-400",
        glowColor: "shadow-blue-500/20",
    },
    {
        key: "spark",
        emoji: "⚡",
        label: "Spark",
        bgGradient: "from-amber-500/20 to-yellow-600/20",
        borderColor: "border-amber-500/40 hover:border-amber-400",
        glowColor: "shadow-amber-500/20",
    },
    {
        key: "focus",
        emoji: "🎯",
        label: "Focus",
        bgGradient: "from-rose-500/20 to-red-600/20",
        borderColor: "border-rose-500/40 hover:border-rose-400",
        glowColor: "shadow-rose-500/20",
    },
    {
        key: "star",
        emoji: "⭐",
        label: "Star",
        bgGradient: "from-yellow-500/20 to-amber-600/20",
        borderColor: "border-yellow-500/40 hover:border-yellow-400",
        glowColor: "shadow-yellow-500/20",
    },
    {
        key: "owl",
        emoji: "🦉",
        label: "Owl",
        bgGradient: "from-purple-500/20 to-violet-600/20",
        borderColor: "border-purple-500/40 hover:border-purple-400",
        glowColor: "shadow-purple-500/20",
    },
    {
        key: "compass",
        emoji: "🧭",
        label: "Compass",
        bgGradient: "from-cyan-500/20 to-sky-600/20",
        borderColor: "border-cyan-500/40 hover:border-cyan-400",
        glowColor: "shadow-cyan-500/20",
    },
    {
        key: "tree",
        emoji: "🌲",
        label: "Tree",
        bgGradient: "from-teal-500/20 to-emerald-600/20",
        borderColor: "border-teal-500/40 hover:border-teal-400",
        glowColor: "shadow-teal-500/20",
    },
];
export function getAvatarEmoji(key) {
    if (!key)
        return "🐺";
    const preset = AVATAR_PRESETS.find((p) => p.key.toLowerCase() === key.toLowerCase());
    if (preset)
        return preset.emoji;
    // If the key is an emoji or custom string, return it directly
    return key;
}
export function getInitials(name) {
    if (!name)
        return "SM";
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0)
        return "SM";
    if (parts.length === 1)
        return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
