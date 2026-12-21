export function mapChallengeResponseToChallenge(raw, currentUserId) {
    const creatorName = raw.creatorName || raw.creator?.name || "Student";
    const opponentName = raw.opponentName || raw.opponent?.name || "Opponent";
    const winnerNickname = raw.winnerId
        ? raw.winnerId === raw.creatorId
            ? creatorName
            : opponentName
        : undefined;
    let mappedStatus = "active";
    const rawLower = (raw.status || "").toLowerCase();
    if (rawLower === "completed" ||
        rawLower === "draw" ||
        rawLower === "pending" ||
        rawLower === "cancelled" ||
        rawLower === "disputed") {
        mappedStatus = rawLower;
    }
    const durationDays = raw.durationDays === 7 || raw.durationDays === 14 || raw.durationDays === 30
        ? raw.durationDays
        : 14;
    const challengeTitle = raw.report?.summaryJson?.title ||
        `${creatorName} vs ${opponentName} (${durationDays}d)`;
    return {
        id: raw.id,
        title: challengeTitle,
        creatorId: raw.creatorId,
        creatorNickname: creatorName,
        creatorAvatar: "🐺",
        opponentId: raw.opponentId,
        opponentNickname: opponentName,
        opponentAvatar: "🦁",
        durationDays,
        stakePoints: raw.stakePoints,
        status: mappedStatus,
        startDate: raw.startDate ? raw.startDate.split("T")[0] : "",
        endDate: raw.endDate ? raw.endDate.split("T")[0] : "",
        creatorCheckIns: (raw.creatorCheckIns || []).map((c) => ({
            date: c.date,
            status: c.status === "ON_TRACK" ? "on_track" : "slipped",
        })),
        opponentCheckIns: (raw.opponentCheckIns || []).map((c) => ({
            date: c.date,
            status: c.status === "ON_TRACK" ? "on_track" : "slipped",
        })),
        winnerId: raw.winnerId || undefined,
        winnerNickname,
        winReason: raw.resultType === "WIN"
            ? "streak"
            : raw.resultType === "DRAW"
                ? "draw"
                : raw.resultType === "WALKOVER"
                    ? "walkover"
                    : undefined,
        creatorConfirmed: !!raw.result?.creatorConfirmedAt,
        opponentConfirmed: !!raw.result?.opponentConfirmedAt,
        disputed: mappedStatus === "disputed",
        pointsMoved: raw.result?.pointsMoved ?? (mappedStatus === "completed" ? raw.stakePoints * 2 : raw.stakePoints),
    };
}
