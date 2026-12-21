// Optional subtle sound effects using Web Audio API synthesis
// OFF by default. No external audio files needed.
export class SoundService {
    static isMuted() {
        if (typeof window === "undefined")
            return true;
        try {
            const stored = localStorage.getItem("streakmates_sound_enabled");
            return stored !== "true"; // OFF by default
        }
        catch {
            return true;
        }
    }
    static isEnabled() {
        return !this.isMuted();
    }
    static setEnabled(enabled) {
        if (typeof window === "undefined")
            return;
        try {
            localStorage.setItem("streakmates_sound_enabled", enabled ? "true" : "false");
        }
        catch {
            // ignore
        }
    }
    static playCheerChime() {
        if (this.isMuted())
            return;
        this.synthesizeChime([523.25, 659.25, 783.99, 1046.5]); // C5 - E5 - G5 - C6 joyful chord
    }
    static playCheckInSuccess() {
        if (this.isMuted())
            return;
        this.synthesizeChime([440, 554.37, 659.25, 880]); // A4 - C#5 - E5 - A5 bright
    }
    static playMilestoneFanfare() {
        if (this.isMuted())
            return;
        this.synthesizeChime([392, 523.25, 659.25, 783.99, 1046.5]); // G4 - C5 - E5 - G5 - C6
    }
    static synthesizeChime(frequencies) {
        try {
            const AudioCtx = window.AudioContext ||
                window.webkitAudioContext;
            if (!AudioCtx)
                return;
            const ctx = new AudioCtx();
            frequencies.forEach((freq, index) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = "sine";
                osc.frequency.setValueAtTime(freq, ctx.currentTime + index * 0.08);
                // Soft, gentle envelope
                gain.gain.setValueAtTime(0.001, ctx.currentTime + index * 0.08);
                gain.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + index * 0.08 + 0.03);
                gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + index * 0.08 + 0.45);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(ctx.currentTime + index * 0.08);
                osc.stop(ctx.currentTime + index * 0.08 + 0.5);
            });
            // Cleanup
            setTimeout(() => {
                if (ctx.state !== "closed") {
                    ctx.close();
                }
            }, 1000);
        }
        catch {
            // Audio playback failed or blocked by browser autoplay policy
        }
    }
}
