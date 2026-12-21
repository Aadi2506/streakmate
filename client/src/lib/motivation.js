export const DAILY_MOTIVATIONS = [
    "Small daily habits quietly build extraordinary momentum.",
    "Your future self is already thankful for today's focus.",
    "Consistency isn't about being perfect; it's about showing up.",
    "Every hour you invest in yourself pays dividends tomorrow.",
    "Clarity of mind is the ultimate student superpower.",
    "One focused study session changes the trajectory of your week.",
    "You don't need motivation when you have a gentle, steady routine.",
    "Focus is like a muscle: each repetition makes you stronger.",
    "Discipline today equals freedom during finals week.",
    "Protect your energy; great ideas need calm headspace to grow.",
    "Celebrate the quiet victories nobody else sees.",
    "The secret of getting ahead is simply taking the next small step.",
    "Distraction is cheap, but deep focus is rare and invaluable.",
    "Take a breath, reset your shoulders, and keep moving forward.",
    "Progress is measured in days kept, not moments doubted.",
    "Your brain adapts to whatever you practice most today.",
    "Stay curious, stay consistent, and let your streak do the talking.",
    "Quiet progress compounds louder than temporary hype.",
    "A calm morning routine sets the stage for high exam performance.",
    "When urges arise, remember: this feeling peaks and passes in 10 minutes.",
    "You are building self-trust with every single on-track day.",
    "Small adjustments in daily habits create massive shifts in semester results.",
    "Doubt is just a thought; discipline is an intentional choice.",
    "Every milestone starts with the courage to protect Day 1.",
    "Keep your standards high and your daily actions manageable.",
    "Real confidence comes from keeping small promises to yourself.",
    "Peace of mind is the greatest study partner you can have.",
    "Focus on the process today; the outcomes will take care of themselves.",
    "You've handled tough study days before, and you can handle today too.",
    "Rest when you're tired, but don't give up on your trajectory.",
    "Energy flows where attention goes: keep your eyes on your goals.",
    "Good habits make time your ally; bad habits make time your enemy.",
    "Your dedication right now is opening doors you haven't seen yet.",
    "A clear conscience and a sound night's sleep are priceless.",
    "Replace the urge to escape with curiosity about what you can achieve.",
    "Every slip is simply feedback: learn the trigger and step forward.",
    "Honor the goals you set for yourself in your calmest moments.",
    "You are stronger than a momentary impulse.",
    "The easiest day to stay disciplined is always today.",
    "Be patient with yourself: deep roots take time to anchor.",
    "Notice how much lighter you feel when you stay in control.",
    "Action cures hesitation. Start with just five minutes of study.",
    "Campus life is full of noise; your streak is your anchor.",
    "Prioritize what matters most over what feels urgent in the moment.",
    "Celebrate how far you've come since the day you decided to start.",
    "Mastering your attention is the highest form of self-respect.",
    "Your habits shape your identity, one decision at a time.",
    "When you feel like wandering, take three deep breaths and pause.",
    "Great scholars aren't smarter; they just protect their attention.",
    "Every on-track check-in is a vote for the person you want to become.",
    "Clear mind, sharp memory, confident exams: you are earning this.",
    "The effort you put in when no one is watching builds true grit.",
    "Treat yourself with compassion, but keep your standards intact.",
    "A steady streak reflects a steady commitment to your potential.",
    "Feed your ambition, starve your distractions.",
    "You deserve the peaceful clarity that discipline brings.",
    "Stay grounded in the present; this moment is the only one you direct.",
    "Your focus today creates the freedom you will enjoy tomorrow.",
    "One good choice naturally leads into the next. Keep the chain unbroken.",
    "Trust the quiet work you are putting in day after day.",
    "You're not just saving time; you're reclaiming your mental freedom.",
    "Show up today with kindness, focus, and quiet determination.",
    "Proud of you for choosing growth over convenience today.",
];
export function getDailyMotivation(date) {
    const d = date || new Date();
    // Deterministic daily index based on day of the year
    const startOfYear = new Date(d.getFullYear(), 0, 1);
    const dayOfYear = Math.floor((d.getTime() - startOfYear.getTime()) / (1000 * 60 * 60 * 24));
    const index = Math.abs(dayOfYear) % DAILY_MOTIVATIONS.length;
    return DAILY_MOTIVATIONS[index];
}
export function getTimeGreeting(userName) {
    const hour = new Date().getHours();
    let timeSalutation = "Good day";
    if (hour >= 5 && hour < 12) {
        timeSalutation = "Good morning";
    }
    else if (hour >= 12 && hour < 17) {
        timeSalutation = "Good afternoon";
    }
    else if (hour >= 17 && hour < 22) {
        timeSalutation = "Good evening";
    }
    else {
        timeSalutation = "Late night focus";
    }
    return userName ? `${timeSalutation}, ${userName}` : timeSalutation;
}
