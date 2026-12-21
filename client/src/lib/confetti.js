import confetti from 'canvas-confetti';
export const triggerCelebration = () => {
    if (typeof window === 'undefined')
        return;
    // Respect user preference for reduced motion
    try {
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return;
        }
    }
    catch {
        // If matchMedia is unavailable, proceed safely
    }
    try {
        // First burst
        confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#22c55e', '#3b82f6', '#eab308', '#ec4899', '#8b5cf6'],
            disableForReducedMotion: true,
        });
        // Second celebratory burst 300ms later
        setTimeout(() => {
            try {
                if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                    return;
                }
                confetti({
                    particleCount: 50,
                    angle: 60,
                    spread: 55,
                    origin: { x: 0 },
                    colors: ['#22c55e', '#10b981', '#3b82f6'],
                    disableForReducedMotion: true,
                });
                confetti({
                    particleCount: 50,
                    angle: 120,
                    spread: 55,
                    origin: { x: 1 },
                    colors: ['#f59e0b', '#ec4899', '#8b5cf6'],
                    disableForReducedMotion: true,
                });
            }
            catch {
                // Fallback gracefully if canvas is unavailable
            }
        }, 300);
    }
    catch {
        // Fallback gracefully if canvas or WebGL is unavailable
    }
};
