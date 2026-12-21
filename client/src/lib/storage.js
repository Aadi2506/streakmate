import { INITIAL_USER, INITIAL_STREAK, INITIAL_CHECKINS, INITIAL_FRIENDS, INITIAL_CHALLENGES, INITIAL_TRANSACTIONS, INITIAL_BADGES, INITIAL_HABITS, INITIAL_MESSAGES, } from "./seedData";
const STORAGE_KEYS = {
    USER: "streakmates_user_v1",
    STREAK: "streakmates_streak_v1",
    CHECKINS: "streakmates_checkins_v1",
    FRIENDS: "streakmates_friends_v1",
    CHALLENGES: "streakmates_challenges_v1",
    TRANSACTIONS: "streakmates_transactions_v1",
    BADGES: "streakmates_badges_v1",
    HABITS: "streakmates_habits_v1",
    MESSAGES: "streakmates_messages_v1",
    SOS_LOGS: "streakmates_sos_logs_v1",
    PIN_LOCKED: "streakmates_pin_locked_v1",
};
// Safe LocalStorage helpers
function getFromStorage(key, fallback) {
    if (typeof window === "undefined")
        return fallback;
    try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : fallback;
    }
    catch (e) {
        console.error(`Error reading ${key} from localStorage`, e);
        return fallback;
    }
}
function setToStorage(key, value) {
    if (typeof window === "undefined")
        return;
    try {
        localStorage.setItem(key, JSON.stringify(value));
    }
    catch (e) {
        console.error(`Error saving ${key} to localStorage`, e);
    }
}
export const StorageService = {
    // User Profile
    getUser: () => getFromStorage(STORAGE_KEYS.USER, INITIAL_USER),
    saveUser: (user) => setToStorage(STORAGE_KEYS.USER, user),
    // Streak
    getStreak: () => getFromStorage(STORAGE_KEYS.STREAK, INITIAL_STREAK),
    saveStreak: (streak) => setToStorage(STORAGE_KEYS.STREAK, streak),
    // CheckIns
    getCheckIns: () => getFromStorage(STORAGE_KEYS.CHECKINS, INITIAL_CHECKINS),
    saveCheckIns: (checkIns) => setToStorage(STORAGE_KEYS.CHECKINS, checkIns),
    // Friends
    getFriends: () => getFromStorage(STORAGE_KEYS.FRIENDS, INITIAL_FRIENDS),
    saveFriends: (friends) => setToStorage(STORAGE_KEYS.FRIENDS, friends),
    // Challenges
    getChallenges: () => getFromStorage(STORAGE_KEYS.CHALLENGES, INITIAL_CHALLENGES),
    saveChallenges: (challenges) => setToStorage(STORAGE_KEYS.CHALLENGES, challenges),
    // Transactions
    getTransactions: () => getFromStorage(STORAGE_KEYS.TRANSACTIONS, INITIAL_TRANSACTIONS),
    saveTransactions: (txs) => setToStorage(STORAGE_KEYS.TRANSACTIONS, txs),
    // Badges
    getBadges: () => getFromStorage(STORAGE_KEYS.BADGES, INITIAL_BADGES),
    saveBadges: (badges) => setToStorage(STORAGE_KEYS.BADGES, badges),
    // Habits
    getHabits: () => getFromStorage(STORAGE_KEYS.HABITS, INITIAL_HABITS),
    saveHabits: (habits) => setToStorage(STORAGE_KEYS.HABITS, habits),
    // Messages
    getMessages: () => getFromStorage(STORAGE_KEYS.MESSAGES, INITIAL_MESSAGES),
    saveMessages: (messages) => setToStorage(STORAGE_KEYS.MESSAGES, messages),
    // SOS Logs
    getSOSLogs: () => getFromStorage(STORAGE_KEYS.SOS_LOGS, []),
    saveSOSLogs: (logs) => setToStorage(STORAGE_KEYS.SOS_LOGS, logs),
    // PIN Lock
    isPinLocked: () => getFromStorage(STORAGE_KEYS.PIN_LOCKED, false),
    setPinLocked: (val) => setToStorage(STORAGE_KEYS.PIN_LOCKED, val),
    // Perform daily check-in
    recordCheckIn: (status, mood, triggerTags, note) => {
        const today = new Date().toISOString().split("T")[0];
        const checkIns = StorageService.getCheckIns();
        const streak = StorageService.getStreak();
        const user = StorageService.getUser();
        const txs = StorageService.getTransactions();
        const badges = StorageService.getBadges();
        // Check if already checked in today
        const existingIndex = checkIns.findIndex((c) => c.date === today);
        const newRecord = {
            id: `c-${Date.now()}`,
            date: today,
            status,
            mood,
            triggerTags,
            privateNote: note,
            createdAt: new Date().toISOString(),
        };
        if (existingIndex >= 0) {
            checkIns[existingIndex] = newRecord;
        }
        else {
            checkIns.push(newRecord);
        }
        StorageService.saveCheckIns(checkIns);
        if (status === "on_track") {
            const newCurrent = streak.lastCheckInDate === today ? streak.currentStreak : streak.currentStreak + 1;
            const newBest = Math.max(streak.bestStreak, newCurrent);
            const newClean = streak.totalCleanDays + (streak.lastCheckInDate === today ? 0 : 1);
            const updatedStreak = {
                currentStreak: newCurrent,
                bestStreak: newBest,
                totalCleanDays: newClean,
                lastCheckInDate: today,
            };
            StorageService.saveStreak(updatedStreak);
            // Add points +5
            const newPoints = user.points + 5;
            StorageService.saveUser({ ...user, points: newPoints });
            txs.unshift({
                id: `tx-${Date.now()}`,
                amount: 5,
                reason: "Daily Check-in On Track",
                timestamp: new Date().toISOString(),
            });
            // Check 7-day bonus
            if (newCurrent === 7) {
                txs.unshift({
                    id: `tx-bonus-7-${Date.now()}`,
                    amount: 30,
                    reason: "7-Day Streak Bonus Milestone!",
                    timestamp: new Date().toISOString(),
                });
                StorageService.saveUser({ ...user, points: newPoints + 30 });
            }
            // Check 30-day bonus
            if (newCurrent === 30) {
                txs.unshift({
                    id: `tx-bonus-30-${Date.now()}`,
                    amount: 150,
                    reason: "30-Day Streak Transformation Bonus!",
                    timestamp: new Date().toISOString(),
                });
                StorageService.saveUser({ ...user, points: newPoints + 150 });
            }
            StorageService.saveTransactions(txs);
            // Check Badges
            let badgeChanged = false;
            badges.forEach((b) => {
                if (b.id === "b-streak-3" && newCurrent >= 3 && !b.unlocked) {
                    b.unlocked = true;
                    b.unlockedAt = today;
                    badgeChanged = true;
                }
                if (b.id === "b-streak-7" && newCurrent >= 7 && !b.unlocked) {
                    b.unlocked = true;
                    b.unlockedAt = today;
                    badgeChanged = true;
                }
                if (b.id === "b-streak-14" && newCurrent >= 14 && !b.unlocked) {
                    b.unlocked = true;
                    b.unlockedAt = today;
                    badgeChanged = true;
                }
                if (b.id === "b-streak-30" && newCurrent >= 30 && !b.unlocked) {
                    b.unlocked = true;
                    b.unlockedAt = today;
                    badgeChanged = true;
                }
            });
            if (badgeChanged)
                StorageService.saveBadges(badges);
            // Also update active challenges
            const challenges = StorageService.getChallenges();
            challenges.forEach((ch) => {
                if (ch.status === "active") {
                    const hasLogged = ch.creatorCheckIns.some((c) => c.date === today);
                    if (!hasLogged) {
                        ch.creatorCheckIns.push({ date: today, status: "on_track" });
                    }
                }
            });
            StorageService.saveChallenges(challenges);
        }
        else {
            // Slipped - shame-free reset per PRD
            const updatedStreak = {
                currentStreak: 0, // reset to 0
                bestStreak: streak.bestStreak, // preserve best
                totalCleanDays: streak.totalCleanDays,
                lastCheckInDate: today,
            };
            StorageService.saveStreak(updatedStreak);
            // Unlock comeback badge if previously had a streak
            const badges = StorageService.getBadges();
            const comebackBadge = badges.find((b) => b.id === "b-comeback");
            if (comebackBadge && !comebackBadge.unlocked) {
                comebackBadge.unlocked = true;
                comebackBadge.unlockedAt = today;
                StorageService.saveBadges(badges);
            }
            // Update active challenge for creator
            const challenges = StorageService.getChallenges();
            challenges.forEach((ch) => {
                if (ch.status === "active") {
                    ch.creatorCheckIns.push({ date: today, status: "slipped" });
                }
            });
            StorageService.saveChallenges(challenges);
        }
    },
    // Record SOS Urge Win
    recordSOSWin: (technique, feelingBefore, feelingAfter, notes) => {
        const logs = StorageService.getSOSLogs();
        logs.unshift({
            id: `sos-${Date.now()}`,
            timestamp: new Date().toISOString(),
            technique,
            feelingBefore,
            feelingAfter,
            notes,
        });
        StorageService.saveSOSLogs(logs);
        // Reward points (+2 points)
        const user = StorageService.getUser();
        const updatedUser = { ...user, points: user.points + 2 };
        StorageService.saveUser(updatedUser);
        const txs = StorageService.getTransactions();
        txs.unshift({
            id: `tx-sos-${Date.now()}`,
            amount: 2,
            reason: "Urge Overcome (SOS 10-Min Win)",
            timestamp: new Date().toISOString(),
        });
        StorageService.saveTransactions(txs);
    },
    // Send cheer or nudge
    sendCheer: (friendId, emoji) => {
        const user = StorageService.getUser();
        const msgs = StorageService.getMessages();
        const txs = StorageService.getTransactions();
        const friends = StorageService.getFriends();
        const friend = friends.find((f) => f.id === friendId);
        const friendName = friend ? friend.nickname : "Friend";
        msgs.push({
            id: `m-${Date.now()}`,
            sender: user.nickname,
            avatar: user.avatar,
            text: `${emoji} Sent encouragement to ${friendName}: "Stay strong, you got this!"`,
            timestamp: "Just now",
            isSelf: true,
            isNudge: true,
        });
        StorageService.saveMessages(msgs);
        // Reward +2 points for helping a friend
        const updatedUser = { ...user, points: user.points + 2 };
        StorageService.saveUser(updatedUser);
        txs.unshift({
            id: `tx-cheer-${Date.now()}`,
            amount: 2,
            reason: `Supported mate ${friendName}`,
            timestamp: new Date().toISOString(),
        });
        StorageService.saveTransactions(txs);
    },
    // Create Challenge (Bet)
    createChallenge: (opponentNickname, opponentAvatar, durationDays, stakePoints) => {
        const user = StorageService.getUser();
        if (user.points < stakePoints) {
            throw new Error(`Insufficient points. You have ${user.points} points, need ${stakePoints}.`);
        }
        // Deduct stake points from balance (locked into pool)
        const updatedUser = { ...user, points: user.points - stakePoints };
        StorageService.saveUser(updatedUser);
        const txs = StorageService.getTransactions();
        txs.unshift({
            id: `tx-stake-${Date.now()}`,
            amount: -stakePoints,
            reason: `Staked in 1-on-1 Challenge vs ${opponentNickname}`,
            timestamp: new Date().toISOString(),
        });
        StorageService.saveTransactions(txs);
        const today = new Date().toISOString().split("T")[0];
        const endDate = new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000)
            .toISOString()
            .split("T")[0];
        const newChallenge = {
            id: `ch-${Date.now()}`,
            title: `${durationDays}-Day Discipline Duel`,
            creatorNickname: user.nickname,
            creatorAvatar: user.avatar,
            opponentNickname,
            opponentAvatar,
            durationDays,
            stakePoints,
            status: "active",
            startDate: today,
            endDate,
            creatorCheckIns: [{ date: today, status: "on_track" }],
            opponentCheckIns: [{ date: today, status: "on_track" }],
            creatorConfirmed: false,
            opponentConfirmed: false,
            disputed: false,
        };
        const challenges = StorageService.getChallenges();
        challenges.unshift(newChallenge);
        StorageService.saveChallenges(challenges);
        return newChallenge;
    },
    // Complete Challenge and resolve winner according to PRD 6.4
    resolveChallenge: (challengeId) => {
        const challenges = StorageService.getChallenges();
        const chIndex = challenges.findIndex((c) => c.id === challengeId);
        if (chIndex < 0)
            return null;
        const ch = challenges[chIndex];
        const user = StorageService.getUser();
        const txs = StorageService.getTransactions();
        const badges = StorageService.getBadges();
        // Calculate creator final streak & on-track count
        let creatorStreak = 0;
        for (let i = ch.creatorCheckIns.length - 1; i >= 0; i--) {
            if (ch.creatorCheckIns[i].status === "on_track")
                creatorStreak++;
            else
                break;
        }
        const creatorOnTrackDays = ch.creatorCheckIns.filter((c) => c.status === "on_track").length;
        // Calculate opponent final streak & on-track count
        let opponentStreak = 0;
        for (let i = ch.opponentCheckIns.length - 1; i >= 0; i--) {
            if (ch.opponentCheckIns[i].status === "on_track")
                opponentStreak++;
            else
                break;
        }
        const opponentOnTrackDays = ch.opponentCheckIns.filter((c) => c.status === "on_track").length;
        let winner = "";
        let reason = "draw";
        let status = "completed";
        // Rule 1: longer current streak wins
        if (creatorStreak > opponentStreak) {
            winner = ch.creatorNickname;
            reason = "streak";
        }
        else if (opponentStreak > creatorStreak) {
            winner = ch.opponentNickname;
            reason = "streak";
        }
        else {
            // Rule 2: equal streaks -> more total on-track days wins
            if (creatorOnTrackDays > opponentOnTrackDays) {
                winner = ch.creatorNickname;
                reason = "total_days";
            }
            else if (opponentOnTrackDays > creatorOnTrackDays) {
                winner = ch.opponentNickname;
                reason = "total_days";
            }
            else {
                // Rule 3: draw
                winner = "";
                reason = "draw";
                status = "draw";
            }
        }
        ch.status = status;
        ch.winnerNickname = winner;
        ch.winReason = reason;
        ch.creatorConfirmed = true;
        ch.opponentConfirmed = true;
        // Total pool = 2 * stake
        const totalPool = ch.stakePoints * 2;
        if (winner === user.nickname) {
            // User won! Receives full pool (net +stake)
            const newPoints = user.points + totalPool;
            StorageService.saveUser({ ...user, points: newPoints });
            txs.unshift({
                id: `tx-win-${Date.now()}`,
                amount: totalPool,
                reason: `Won 1-on-1 Challenge vs ${ch.opponentNickname}! (Pool: +${totalPool})`,
                timestamp: new Date().toISOString(),
                challengeId: ch.id,
            });
            StorageService.saveTransactions(txs);
            // Unlock Challenge Champion badge
            const champBadge = badges.find((b) => b.id === "b-challenge-champ");
            if (champBadge) {
                champBadge.unlocked = true;
                champBadge.unlockedAt = new Date().toISOString().split("T")[0];
                StorageService.saveBadges(badges);
            }
        }
        else if (status === "draw") {
            // Stakes returned
            const newPoints = user.points + ch.stakePoints;
            StorageService.saveUser({ ...user, points: newPoints });
            txs.unshift({
                id: `tx-draw-${Date.now()}`,
                amount: ch.stakePoints,
                reason: `Challenge Draw vs ${ch.opponentNickname} (Stake returned)`,
                timestamp: new Date().toISOString(),
                challengeId: ch.id,
            });
            StorageService.saveTransactions(txs);
            // Unlock Equal Match badge
            const drawBadge = badges.find((b) => b.id === "b-equal-match");
            if (drawBadge) {
                drawBadge.unlocked = true;
                drawBadge.unlockedAt = new Date().toISOString().split("T")[0];
                StorageService.saveBadges(badges);
            }
        }
        challenges[chIndex] = ch;
        StorageService.saveChallenges(challenges);
        return ch;
    },
    // Export all user data as formatted JSON
    exportData: () => {
        return {
            exportDate: new Date().toISOString(),
            user: StorageService.getUser(),
            streak: StorageService.getStreak(),
            checkIns: StorageService.getCheckIns(),
            challenges: StorageService.getChallenges(),
            transactions: StorageService.getTransactions(),
            badges: StorageService.getBadges(),
            habits: StorageService.getHabits(),
            sosLogs: StorageService.getSOSLogs(),
        };
    },
    // Permanent Delete Data (PRD F29 & Section 8)
    permanentlyDeleteAllData: () => {
        if (typeof window !== "undefined") {
            Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
            window.location.reload();
        }
    },
};
