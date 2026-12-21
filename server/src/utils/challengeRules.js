export function determineChallengeWinner(creator, opponent) {
  const creatorWalkover = creator.hasQuit || creator.missedDays >= 3;
  const opponentWalkover = opponent.hasQuit || opponent.missedDays >= 3;

  if (opponentWalkover && !creatorWalkover) {
    return { winnerId: creator.userId, resultType: "WALKOVER", winReason: "walkover" };
  }
  if (creatorWalkover && !opponentWalkover) {
    return { winnerId: opponent.userId, resultType: "WALKOVER", winReason: "walkover" };
  }
  if (creator.streak > opponent.streak) {
    return { winnerId: creator.userId, resultType: "WIN", winReason: "streak" };
  }
  if (opponent.streak > creator.streak) {
    return { winnerId: opponent.userId, resultType: "WIN", winReason: "streak" };
  }
  if (creator.onTrackDays > opponent.onTrackDays) {
    return { winnerId: creator.userId, resultType: "WIN", winReason: "total_days" };
  }
  if (opponent.onTrackDays > creator.onTrackDays) {
    return { winnerId: opponent.userId, resultType: "WIN", winReason: "total_days" };
  }
  return { winnerId: null, resultType: "DRAW", winReason: "draw" };
}

export function calculateCheckInsStats(checkins, durationDays) {
  const sorted = [...checkins].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  let streak = 0;
  for (let i = sorted.length - 1; i >= 0; i--) {
    if (sorted[i].status === "ON_TRACK") {
      streak++;
    } else {
      break;
    }
  }

  const onTrackDays = sorted.filter((c) => c.status === "ON_TRACK").length;
  const missedDays = Math.max(0, durationDays - onTrackDays);

  return { streak, onTrackDays, missedDays };
}
