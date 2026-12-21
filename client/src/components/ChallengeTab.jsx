import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Coins,
  FileText,
  Plus,
  Scale,
  Shield,
  Swords,
  Trophy,
} from "lucide-react";

export const ChallengeTab = ({
  challenges,
  friends,
  user,
  onCreateChallenge,
  onOpenWinMoment,
  onOpenReport,
  onResolveDemoChallenge,
  onRespondChallenge,
}) => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedFriendId, setSelectedFriendId] = useState(
    friends[0]?.id || ""
  );
  const [duration, setDuration] = useState(14);
  const [stake, setStake] = useState(50);
  const [showFairnessInfo, setShowFairnessInfo] = useState(false);
  const [createError, setCreateError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [respondingId, setRespondingId] = useState(null);

  useEffect(() => {
    if (friends.length === 0) {
      setSelectedFriendId("");
    } else if (!friends.some((f) => f.id === selectedFriendId)) {
      setSelectedFriendId(friends[0].id);
    }
  }, [friends, selectedFriendId]);

  const pendingChallenges = challenges.filter((c) => c.status === "pending");
  const activeChallenges = challenges.filter((c) => c.status === "active");
  const completedChallenges = challenges.filter(
    (c) => c.status === "completed" || c.status === "draw"
  );

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setCreateError(null);
    const friend =
      friends.find((f) => f.id === selectedFriendId) ||
      (friends.length === 1 ? friends[0] : null);
    if (!friend) {
      setCreateError(
        "Please select a friend from your circle to start an accountability duel."
      );
      return;
    }
    if (stake < 10) {
      setCreateError("Minimum stake is 10 virtual points.");
      return;
    }
    if (stake > 100) {
      setCreateError("Maximum stake is 100 virtual points per duel.");
      return;
    }
    if (user.points < stake) {
      setCreateError(
        `Insufficient virtual points. You currently have ${user.points} pts, but want to stake ${stake} pts.`
      );
      return;
    }
    setIsSubmitting(true);
    try {
      await onCreateChallenge(friend.id, friend.nickname, duration, stake);
      setShowCreateModal(false);
    } catch (err) {
      setCreateError(
        err instanceof Error
          ? err.message
          : "Failed to create duel. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAction = async (challengeId, action) => {
    if (!onRespondChallenge) return;
    setRespondingId(challengeId);
    try {
      await onRespondChallenge(challengeId, action);
    } finally {
      setRespondingId(null);
    }
  };

  const renderInitials = (name) =>
    (name || "?")
      .trim()
      .split(/\s+/)
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 pb-16 pt-6 sm:px-6 lg:px-8 animate-fadeIn">
      {/* Header Banner */}
      <div className="rounded-2xl border border-border/80 bg-card p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Campus accountability pools
            </p>
            <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              1-on-1 Habit Challenges
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
              Pair up with a peer using virtual escrow points. Whoever maintains
              the longer clean streak claims the pool — strictly peer
              encouragement, never real money.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowFairnessInfo(!showFairnessInfo)}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-4 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
            >
              <Scale className="h-3.5 w-3.5 text-muted-foreground" />
              <span>Rules</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setCreateError(null);
                setShowCreateModal(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-4 py-2 text-xs font-medium text-background transition-opacity hover:opacity-90"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New challenge</span>
            </button>
          </div>
        </div>

        {/* Rules Accordion */}
        {showFairnessInfo && (
          <div className="mt-6 grid grid-cols-1 gap-4 border-t border-border/70 pt-5 text-xs md:grid-cols-2 animate-fadeIn">
            <div className="rounded-xl border border-border/70 bg-muted/30 p-4 space-y-2">
              <div className="flex items-center gap-2 font-semibold text-foreground">
                <Shield className="h-4 w-4 text-muted-foreground" />
                <span>Fairness &amp; verification</span>
              </div>
              <ul className="list-disc space-y-1 pl-4 text-muted-foreground leading-relaxed">
                <li>
                  Virtual points lock into escrow once both participants accept.
                </li>
                <li>Both students log daily check-ins transparently.</li>
                <li>
                  Discrepancies trigger a 24-hour review pause to protect
                  stakes.
                </li>
                <li>
                  Slips notify your partner constructively without judgment.
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-border/70 bg-muted/30 p-4 space-y-2">
              <div className="flex items-center gap-2 font-semibold text-foreground">
                <Trophy className="h-4 w-4 text-muted-foreground" />
                <span>How pools settle</span>
              </div>
              <ol className="list-decimal space-y-1 pl-4 text-muted-foreground leading-relaxed">
                <li>
                  The participant with the{" "}
                  <strong className="text-foreground">
                    longer current streak
                  </strong>{" "}
                  at completion wins.
                </li>
                <li>
                  If tied,{" "}
                  <strong className="text-foreground">
                    more total clean days
                  </strong>{" "}
                  decides.
                </li>
                <li>
                  Still tied: full point refund as an{" "}
                  <strong className="text-foreground">Equal Match</strong>.
                </li>
                <li>
                  3 consecutive inactive days defaults victory to the active
                  partner.
                </li>
              </ol>
            </div>
          </div>
        )}
      </div>

      {/* Pending Invitations */}
      {pendingChallenges.length > 0 && (
        <div className="space-y-3">
          <h2 className="flex items-center gap-2 font-display text-sm font-semibold text-foreground">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span>Pending invitations ({pendingChallenges.length})</span>
          </h2>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {pendingChallenges.map((ch) => {
              const isOpponent = ch.opponentId
                ? ch.opponentId === user.id
                : ch.opponentNickname === user.nickname;
              const isCreator = ch.creatorId
                ? ch.creatorId === user.id
                : ch.creatorNickname === user.nickname;
              const isBusy = respondingId === ch.id;

              return (
                <div
                  key={ch.id}
                  className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                        {ch.durationDays} days · Pending
                      </span>
                      <h3 className="mt-1 font-display text-base font-semibold text-foreground">
                        {ch.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {isOpponent
                          ? `Invited by ${ch.creatorNickname}`
                          : `Waiting for ${ch.opponentNickname}`}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="inline-flex items-center gap-1 text-xs font-semibold text-foreground tabular-nums">
                        <Coins className="h-3.5 w-3.5 text-muted-foreground" />
                        <span>{ch.stakePoints} pts</span>
                      </div>
                      <div className="text-[11px] text-muted-foreground tabular-nums">
                        Pool {ch.stakePoints * 2}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 border-t border-border/70 pt-3">
                    {isOpponent ? (
                      <>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleAction(ch.id, "DECLINE")}
                          className="rounded-full border border-border bg-background px-3.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
                        >
                          Decline
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleAction(ch.id, "ACCEPT")}
                          className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-4 py-1.5 text-xs font-medium text-background transition-opacity hover:opacity-90 disabled:opacity-50"
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>Accept</span>
                        </button>
                      </>
                    ) : isCreator ? (
                      <div className="flex w-full items-center justify-between">
                        <span className="text-xs text-muted-foreground">
                          Awaiting confirmation
                        </span>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleAction(ch.id, "CANCEL")}
                          className="rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Active Challenges */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-display text-sm font-semibold text-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            <span>Active challenges ({activeChallenges.length})</span>
          </h2>
          <span className="hidden text-xs text-muted-foreground sm:inline">
            Mutual check-in comparison
          </span>
        </div>

        {activeChallenges.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card/60 px-6 py-14 text-center space-y-4">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-border bg-background text-muted-foreground">
              <Swords className="h-5 w-5" />
            </div>
            <div className="mx-auto max-w-sm space-y-1">
              <h3 className="font-display text-sm font-semibold text-foreground">
                No active challenges
              </h3>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Challenge a study buddy to an accountability pool with virtual
                points to stay consistent together.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setCreateError(null);
                setShowCreateModal(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-5 py-2.5 text-xs font-medium text-background transition-opacity hover:opacity-90"
            >
              <span>Start a challenge</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5">
            {activeChallenges.map((ch) => {
              const isCreator = ch.creatorId
                ? ch.creatorId === user.id
                : ch.creatorNickname === user.nickname;
              const creatorOnTrack = ch.creatorCheckIns.filter(
                (c) => c.status === "on_track"
              ).length;
              const opponentOnTrack = ch.opponentCheckIns.filter(
                (c) => c.status === "on_track"
              ).length;
              const todayIso = new Date().toISOString().slice(0, 10);
              const myCheckIns = isCreator
                ? ch.creatorCheckIns
                : ch.opponentCheckIns;
              const myTodayStatus = myCheckIns.find(
                (c) => c.date === todayIso
              )?.status;
              const remainingDays = ch.endDate
                ? Math.max(
                    0,
                    Math.ceil(
                      (new Date(`${ch.endDate}T00:00:00Z`).getTime() -
                        new Date(`${todayIso}T00:00:00Z`).getTime()) /
                        (1000 * 60 * 60 * 24)
                    )
                  )
                : ch.durationDays;
              const pool = ch.stakePoints * 2;

              return (
                <div
                  key={ch.id}
                  className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm space-y-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-medium text-muted-foreground">
                          {ch.durationDays}-day challenge
                        </span>
                        <span className="text-border">·</span>
                        <span className="font-medium text-foreground tabular-nums">
                          {remainingDays}d remaining
                        </span>
                        <span
                          className={[
                            "rounded-full border px-2 py-0.5 text-[11px] font-medium",
                            myTodayStatus === "on_track"
                              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                              : "border-border bg-muted/50 text-muted-foreground",
                          ].join(" ")}
                        >
                          {myTodayStatus === "on_track"
                            ? "Checked in today"
                            : myTodayStatus === "slipped"
                            ? "Slip logged"
                            : "Pending check-in"}
                        </span>
                      </div>

                      <h3 className="font-display text-lg font-semibold tracking-tight text-foreground">
                        {ch.title}
                      </h3>

                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>
                          {ch.startDate} → {ch.endDate}
                        </span>
                      </div>
                    </div>

                    <div className="rounded-xl border border-border bg-muted/30 px-4 py-2.5 text-right">
                      <div className="text-[11px] font-medium text-muted-foreground">
                        Escrow pool
                      </div>
                      <div className="mt-0.5 font-display text-sm font-semibold text-foreground tabular-nums">
                        {pool} pts
                      </div>
                    </div>
                  </div>

                  {/* Versus Comparison */}
                  <div className="rounded-xl border border-border/70 bg-background/70 p-4 sm:p-5 space-y-5">
                    <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-7">
                      <div className="flex items-center gap-3 md:col-span-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border bg-muted text-xs font-semibold text-foreground">
                          {renderInitials(ch.creatorNickname)}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm font-semibold text-foreground">
                              {ch.creatorNickname}
                            </span>
                            {isCreator && (
                              <span className="rounded-full bg-foreground px-1.5 py-0.5 text-[10px] font-medium text-background">
                                You
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 inline-flex items-center gap-1 text-xs text-muted-foreground">
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                            <span className="tabular-nums">
                              {creatorOnTrack}d clean
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col items-center justify-center md:col-span-1">
                        <span className="rounded-full border border-border bg-card px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">
                          VS
                        </span>
                      </div>

                      <div className="flex items-center gap-3 md:col-span-3 md:flex-row-reverse md:text-right">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border bg-muted text-xs font-semibold text-foreground">
                          {renderInitials(ch.opponentNickname)}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5 md:justify-end">
                            {!isCreator && (
                              <span className="rounded-full bg-foreground px-1.5 py-0.5 text-[10px] font-medium text-background">
                                You
                              </span>
                            )}
                            <span className="text-sm font-semibold text-foreground">
                              {ch.opponentNickname}
                            </span>
                          </div>
                          <div className="mt-0.5 inline-flex items-center gap-1 text-xs text-muted-foreground md:justify-end">
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                            <span className="tabular-nums">
                              {opponentOnTrack}d clean
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 border-t border-border/70 pt-4 sm:grid-cols-2">
                      {[
                        {
                          name: ch.creatorNickname,
                          count: creatorOnTrack,
                          total: ch.durationDays,
                        },
                        {
                          name: ch.opponentNickname,
                          count: opponentOnTrack,
                          total: ch.durationDays,
                        },
                      ].map((p) => (
                        <div key={p.name} className="space-y-1.5">
                          <div className="flex justify-between text-xs">
                            <span className="font-medium text-foreground">
                              {p.name}
                            </span>
                            <span className="text-muted-foreground tabular-nums">
                              {p.count} / {p.total}d
                            </span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                            <div
                              className="h-full rounded-full bg-foreground transition-all duration-300"
                              style={{
                                width: `${Math.min(
                                  100,
                                  (p.count / p.total) * 100
                                )}%`,
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <Link
                      to={`/challenges/${ch.id}`}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground transition-opacity hover:opacity-75"
                    >
                      <span>View details</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => onResolveDemoChallenge(ch.id)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-4 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                      title="Simulate finish to preview completion report"
                    >
                      <Trophy className="h-3.5 w-3.5 text-muted-foreground" />
                      <span>Preview finish</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Completed Challenges */}
      <div className="space-y-3 pt-2">
        <h2 className="flex items-center gap-2 font-display text-sm font-semibold text-foreground">
          <Trophy className="h-4 w-4 text-muted-foreground" />
          <span>Completed &amp; reports ({completedChallenges.length})</span>
        </h2>

        {completedChallenges.length === 0 ? (
          <div className="rounded-2xl border border-border/80 bg-card/60 p-6 text-center text-xs text-muted-foreground">
            Completed challenges will generate printable verification reports
            here.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {completedChallenges.map((ch) => {
              const isWinner =
                (Boolean(user.id) && ch.winnerId === user.id) ||
                ch.winnerNickname === user.nickname;
              const isDraw = ch.status === "draw" || !ch.winnerNickname;
              return (
                <div
                  key={ch.id}
                  className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                        {ch.durationDays} days · {ch.status}
                      </span>
                      <h3 className="mt-1 font-display text-sm font-semibold text-foreground">
                        {ch.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {ch.creatorNickname} vs {ch.opponentNickname}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-xs font-semibold text-foreground tabular-nums">
                        {ch.stakePoints * 2} pts
                      </div>
                      <span
                        className={[
                          "text-[11px] font-medium",
                          isWinner
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-muted-foreground",
                        ].join(" ")}
                      >
                        {isWinner
                          ? "Won"
                          : isDraw
                          ? "Draw"
                          : "Completed"}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 border-t border-border/70 pt-3">
                    <button
                      type="button"
                      onClick={() => onOpenWinMoment(ch)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-border bg-background py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                    >
                      <Trophy className="h-3.5 w-3.5 text-muted-foreground" />
                      <span>Summary</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenReport(ch)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-foreground py-2 text-xs font-medium text-background transition-opacity hover:opacity-90"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>Report</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Challenge Modal */}
      {showCreateModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-duel-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm animate-fadeIn"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowCreateModal(false);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") setShowCreateModal(false);
          }}
        >
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-2xl space-y-5 text-left">
            <div>
              <h3
                id="create-duel-title"
                className="font-display text-lg font-semibold tracking-tight text-foreground"
              >
                New accountability challenge
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Pick a peer, set a target duration, and lock virtual points in
                escrow.
              </p>
            </div>

            {createError && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs font-medium text-rose-700 dark:text-rose-300"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{createError}</span>
              </div>
            )}

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="challenge-opponent-select"
                  className="mb-1.5 block text-xs font-medium text-foreground"
                >
                  Opponent
                </label>
                {friends.length === 0 ? (
                  <div className="space-y-2 rounded-xl border border-border bg-muted/40 p-3.5 text-xs text-muted-foreground">
                    <p>
                      No friends connected yet. Add a peer in the Friends tab to
                      start a challenge.
                    </p>
                    <Link
                      to="/friends"
                      onClick={() => setShowCreateModal(false)}
                      className="inline-flex items-center gap-1 font-medium text-foreground hover:underline"
                    >
                      <span>Go to Friends</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                ) : (
                  <select
                    id="challenge-opponent-select"
                    value={selectedFriendId}
                    onChange={(e) => {
                      setSelectedFriendId(e.target.value);
                      if (createError) setCreateError(null);
                    }}
                    className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-xs text-foreground focus:border-foreground focus:outline-none"
                  >
                    {friends.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.nickname} ({f.currentStreak}d streak)
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-medium text-foreground">
                  Duration
                </span>
                <div
                  className="grid grid-cols-3 gap-2"
                  role="group"
                  aria-label="Duration in days"
                >
                  {[7, 14, 30].map((d) => (
                    <button
                      key={d}
                      type="button"
                      aria-pressed={duration === d}
                      onClick={() => setDuration(d)}
                      className={[
                        "rounded-xl border py-2 text-xs font-medium transition-colors",
                        duration === d
                          ? "border-foreground bg-foreground text-background"
                          : "border-border bg-background text-muted-foreground hover:text-foreground",
                      ].join(" ")}
                    >
                      {d} days
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-medium text-foreground">
                  Virtual stake (10–100 pts)
                </span>
                <div
                  className="grid grid-cols-3 gap-2"
                  role="group"
                  aria-label="Virtual points to stake"
                >
                  {[20, 50, 100].map((s) => (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={stake === s}
                      onClick={() => {
                        setStake(s);
                        if (createError) setCreateError(null);
                      }}
                      className={[
                        "inline-flex items-center justify-center gap-1 rounded-xl border py-2 text-xs font-medium transition-colors",
                        stake === s
                          ? "border-foreground bg-foreground text-background"
                          : "border-border bg-background text-muted-foreground hover:text-foreground",
                      ].join(" ")}
                    >
                      <Coins className="h-3.5 w-3.5" />
                      <span>{s} pts</span>
                    </button>
                  ))}
                </div>
                <p className="mt-1.5 text-[11px] text-muted-foreground">
                  Balance: {user.points} pts · Total pool: {stake * 2} pts
                </p>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 rounded-full border border-border bg-background py-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={
                    isSubmitting ||
                    friends.length === 0 ||
                    !selectedFriendId ||
                    user.points < stake
                  }
                  className="flex-1 rounded-full bg-foreground py-2.5 text-xs font-medium text-background transition-opacity hover:opacity-90 disabled:opacity-50"
                >
                  {isSubmitting ? "Creating..." : "Create challenge"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
