import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Trophy, Coins, RotateCcw, FileText, CheckCircle2, Clock, AlertCircle, AlertTriangle, Check, X, } from "lucide-react";
import { useAppSession } from "@/context/AppContext";
import { apiClient, ApiClientError } from "@/lib/apiClient";
import { mapChallengeResponseToChallenge } from "@/lib/challengeMapper";
import { WinMomentModal } from "@/components/WinMomentModal";
import { ChallengeReportModal } from "@/components/ChallengeReportModal";
import { getStreakLevel } from "@/lib/streakLevels";
import { SoundService } from "@/lib/audio";
export default function ChallengeDetailPage() {
    const navigate = useNavigate();
    const { user, refreshUser } = useAppSession();
    // Handle params if Promise or Object
    const { id: challengeId } = useParams();
    const [loading, setLoading] = useState(true);
    const [challenge, setChallenge] = useState(null);
    const [errorMessage, setErrorMessage] = useState(null);
    // Modals & Dispute state
    const [showWinModal, setShowWinModal] = useState(false);
    const [showReportModal, setShowReportModal] = useState(false);
    const [confirming, setConfirming] = useState(false);
    const [showDisputeModal, setShowDisputeModal] = useState(false);
    const [disputeReason, setDisputeReason] = useState("");
    const [toast, setToast] = useState(null);
    const showToast = useCallback((message, type = "success") => {
        setToast({ id: `${Date.now()}`, type, message });
        setTimeout(() => {
            setToast((current) => (current?.message === message ? null : current));
        }, 4000);
    }, []);
    const loadChallenge = useCallback(async () => {
        try {
            setErrorMessage(null);
            const data = await apiClient.get(`/api/challenges/${challengeId}`);
            if (data) {
                setChallenge(mapChallengeResponseToChallenge(data, user.id));
            }
        }
        catch (err) {
            if (err instanceof ApiClientError) {
                setErrorMessage(err.message);
            }
            else {
                setErrorMessage("Failed to load challenge details.");
            }
        }
        finally {
            setLoading(false);
        }
    }, [challengeId, user.id]);
    useEffect(() => {
        loadChallenge();
    }, [loadChallenge]);
    const handleConfirmResult = async (action, reason) => {
        setConfirming(true);
        try {
            await apiClient.post(`/api/challenges/${challengeId}/confirm`, {
                action,
                disputeReason: reason || undefined,
            });
            await Promise.all([loadChallenge(), refreshUser()]);
            setShowDisputeModal(false);
            setDisputeReason("");
            if (action === "CONFIRM") {
                try {
                    SoundService.playCheckInSuccess();
                }
                catch {
                    // audio fallback
                }
                showToast("Challenge outcome confirmed successfully.", "success");
            }
            else {
                showToast("Dispute submitted. A 24-hour review pause has been initiated.", "info");
            }
        }
        catch (err) {
            if (err instanceof ApiClientError) {
                showToast(err.message, "error");
            }
            else {
                showToast("Action could not be completed.", "error");
            }
        }
        finally {
            setConfirming(false);
        }
    };
    const handleRespondChallenge = async (action) => {
        setConfirming(true);
        try {
            await apiClient.post(`/api/challenges/${challengeId}/respond`, { action });
            await Promise.all([loadChallenge(), refreshUser()]);
            if (action === "ACCEPT") {
                try {
                    SoundService.playCheckInSuccess();
                }
                catch {
                    // audio fallback
                }
                showToast("Duel accepted and active!", "success");
            }
            else {
                showToast("Duel declined.", "info");
            }
        }
        catch (err) {
            if (err instanceof ApiClientError) {
                showToast(err.message, "error");
            }
            else {
                showToast("Failed to respond to challenge.", "error");
            }
        }
        finally {
            setConfirming(false);
        }
    };
    const handleRematch = async () => {
        if (!challenge)
            return;
        const isCreatorNow = challenge.creatorId
            ? challenge.creatorId === user.id
            : challenge.creatorNickname === user.nickname;
        const oppId = isCreatorNow ? challenge.opponentId : challenge.creatorId;
        if (!oppId) {
            showToast("Could not identify opponent for rematch.", "error");
            return;
        }
        try {
            await apiClient.post("/api/challenges", {
                opponentId: oppId,
                durationDays: challenge.durationDays,
                stakePoints: challenge.stakePoints,
                ageConfirmed: true,
            });
            await refreshUser();
            navigate("/challenges");
        }
        catch (err) {
            showToast(err instanceof ApiClientError ? err.message : "Failed to initiate rematch duel.", "error");
        }
    };
    if (loading) {
        return (<div className="py-24 flex flex-col items-center justify-center text-muted-foreground space-y-3">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin"/>
        <span className="text-xs font-display">Loading duel arena...</span>
      </div>);
    }
    if (errorMessage || !challenge) {
        return (<div className="max-w-2xl mx-auto py-16 text-center space-y-4">
        <div className="w-14 h-14 rounded-3xl bg-supportive-bg border border-supportive-border text-supportive-text mx-auto flex items-center justify-center">
          <AlertCircle className="w-7 h-7"/>
        </div>
        <h1 className="text-xl font-display font-extrabold text-foreground">Duel Not Found</h1>
        <p className="text-xs text-muted-foreground">
          {errorMessage || "The requested duel could not be found or you may not be a participant."}
        </p>
        <Link to="/challenges" className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-2xl bg-card border border-card-border text-xs font-display font-bold text-foreground hover:bg-muted transition shadow-sm">
          <ArrowLeft className="w-4 h-4"/>
          <span>Back to Challenges</span>
        </Link>
      </div>);
    }
    const isCreator = challenge.creatorId
        ? challenge.creatorId === user.id
        : challenge.creatorNickname === user.nickname;
    const isOpponent = challenge.opponentId
        ? challenge.opponentId === user.id
        : challenge.opponentNickname === user.nickname;
    const hasConfirmed = isCreator ? challenge.creatorConfirmed : challenge.opponentConfirmed;
    const p1CheckIns = isCreator ? challenge.creatorCheckIns : challenge.opponentCheckIns;
    const p2CheckIns = isCreator ? challenge.opponentCheckIns : challenge.creatorCheckIns;
    const p1OnTrack = p1CheckIns.filter((c) => c.status === "on_track").length;
    const p2OnTrack = p2CheckIns.filter((c) => c.status === "on_track").length;
    const p1Level = getStreakLevel(p1OnTrack);
    const p2Level = getStreakLevel(p2OnTrack);
    return (<div className="space-y-6 pb-16 max-w-4xl mx-auto relative">
      {/* Toast Notification Container */}
      {toast && (<div className="fixed bottom-5 right-5 z-50 animate-fadeIn">
          <div className={`flex items-center space-x-2.5 px-4 py-3 rounded-2xl border shadow-xl backdrop-blur-md text-xs font-medium ${toast.type === "success"
                ? "bg-mint-soft border-mint/40 text-mint-foreground font-semibold"
                : toast.type === "error"
                    ? "bg-supportive-bg border-supportive-border text-supportive-text"
                    : "bg-card border-card-border text-foreground"}`}>
            {toast.type === "success" ? (<CheckCircle2 className="w-4 h-4 text-mint shrink-0"/>) : (<AlertCircle className="w-4 h-4 text-energy shrink-0"/>)}
            <span>{toast.message}</span>
            <button onClick={() => setToast(null)} className="ml-2 hover:opacity-75 transition cursor-pointer">
              <X className="w-3.5 h-3.5"/>
            </button>
          </div>
        </div>)}

      {/* Top Header Navigation */}
      <div className="flex items-center justify-between">
        <Link to="/challenges" className="inline-flex items-center space-x-2 text-xs font-display font-bold text-muted-foreground hover:text-foreground transition">
          <ArrowLeft className="w-4 h-4"/>
          <span>Back to All Duels</span>
        </Link>

        <div className="flex items-center space-x-2">
          <span className={`text-[10px] font-mono px-3 py-1 rounded-full font-bold uppercase tracking-wider ${challenge.status === "active"
            ? "bg-mint/15 text-mint border border-mint/30"
            : challenge.status === "completed"
                ? "bg-primary/15 text-primary border border-primary/30"
                : challenge.status === "disputed"
                    ? "bg-supportive-bg text-supportive-text border border-supportive-border"
                    : "bg-energy/15 text-energy border border-energy/30"}`}>
            {challenge.status}
          </span>
        </div>
      </div>

      {/* Disputed Alert Banner */}
      {(challenge.status === "disputed" || challenge.disputed) && (<div className="p-4 rounded-2xl bg-supportive-bg border border-supportive-border text-supportive-text text-xs flex items-start space-x-3">
          <AlertTriangle className="w-5 h-5 text-energy shrink-0 mt-0.5"/>
          <div>
            <div className="font-display font-bold text-foreground text-sm">
              24-Hour Dispute Pause Active
            </div>
            <p className="mt-0.5 leading-relaxed text-muted-foreground">
              A dispute was filed for this duel. Virtual points remain safely frozen in escrow while
              logs are reviewed.
              {challenge.disputeReason && (<span className="block mt-1 italic text-supportive-text">
                  &quot;{challenge.disputeReason}&quot;
                </span>)}
            </p>
          </div>
        </div>)}

      {/* Pending Invitation Banner */}
      {challenge.status === "pending" && isOpponent && (<div className="p-5 sm:p-6 rounded-3xl glass-panel bg-card border border-energy/40 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="font-display font-bold text-foreground text-base">
              You have been challenged by {challenge.creatorNickname}!
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Stake: {challenge.stakePoints} pts • Duration: {challenge.durationDays} days • Mutual
              Escrow Pool: {challenge.stakePoints * 2} points.
            </p>
          </div>
          <div className="flex items-center space-x-2 shrink-0">
            <button disabled={confirming} onClick={() => handleRespondChallenge("DECLINE")} className="px-4 py-2 rounded-xl bg-muted hover:bg-supportive-bg text-muted-foreground hover:text-supportive-text text-xs font-semibold transition cursor-pointer">
              Decline
            </button>
            <button disabled={confirming} onClick={() => handleRespondChallenge("ACCEPT")} className="px-5 py-2 rounded-xl bg-mint text-mint-foreground font-display font-bold text-xs shadow-sm transition flex items-center space-x-1.5 cursor-pointer hover:opacity-95">
              <Check className="w-4 h-4"/>
              <span>Accept Duel</span>
            </button>
          </div>
        </div>)}

      {/* Match Overview Hero / Versus Arena */}
      <div className="glass-panel bg-card/85 border border-card-border rounded-3xl p-6 sm:p-8 shadow-sm relative overflow-hidden space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs text-primary font-mono font-bold uppercase tracking-wider">
              {challenge.durationDays}-Day Habit Duel
            </div>
            <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-foreground mt-1">
              {challenge.title}
            </h1>
            <div className="text-xs text-muted-foreground mt-1 flex items-center space-x-2">
              <Clock className="w-3.5 h-3.5"/>
              <span>
                {challenge.startDate || "Start date pending"} &rarr;{" "}
                {challenge.endDate || "End date pending"}
              </span>
            </div>
          </div>

          <div className="bg-card px-5 py-3 rounded-2xl border border-card-border flex items-center space-x-3 self-start sm:self-auto shadow-sm">
            <Coins className="w-6 h-6 text-energy"/>
            <div>
              <div className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">
                Virtual Escrow Pool
              </div>
              <div className="text-lg font-display font-black text-energy">
                {challenge.stakePoints * 2} Points
              </div>
            </div>
          </div>
        </div>

        {/* VERSUS CARDS (Player 1 vs Player 2) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Player 1 (You) */}
          <div className="bg-muted/30 p-5 rounded-2xl border border-card-border space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <span className="text-3xl p-2 bg-card rounded-2xl border border-card-border shadow-sm">
                  {isCreator ? challenge.creatorAvatar : challenge.opponentAvatar}
                </span>
                <div>
                  <div className="font-display font-bold text-foreground text-sm flex items-center space-x-1.5">
                    <span>{user.nickname} (You)</span>
                    <span className="text-xs">{p1Level.badge}</span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Staked: {challenge.stakePoints} pts
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xl font-display font-extrabold text-mint">{p1OnTrack}d</div>
                <div className="text-[10px] text-muted-foreground font-medium">
                  Clean target met
                </div>
              </div>
            </div>

            <div className="w-full bg-muted h-2.5 rounded-full overflow-hidden">
              <div className="bg-mint h-full rounded-full transition-all duration-300" style={{
            width: `${Math.min(100, (p1OnTrack / challenge.durationDays) * 100)}%`,
        }}/>
            </div>
          </div>

          {/* Player 2 (Opponent) */}
          <div className="bg-muted/30 p-5 rounded-2xl border border-card-border space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <span className="text-3xl p-2 bg-card rounded-2xl border border-card-border shadow-sm">
                  {isCreator ? challenge.opponentAvatar : challenge.creatorAvatar}
                </span>
                <div>
                  <div className="font-display font-bold text-foreground text-sm flex items-center space-x-1.5">
                    <span>
                      {isCreator ? challenge.opponentNickname : challenge.creatorNickname}
                    </span>
                    <span className="text-xs">{p2Level.badge}</span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Staked: {challenge.stakePoints} pts
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xl font-display font-extrabold text-primary">{p2OnTrack}d</div>
                <div className="text-[10px] text-muted-foreground font-medium">
                  Clean target met
                </div>
              </div>
            </div>

            <div className="w-full bg-muted h-2.5 rounded-full overflow-hidden">
              <div className="bg-primary h-full rounded-full transition-all duration-300" style={{
            width: `${Math.min(100, (p2OnTrack / challenge.durationDays) * 100)}%`,
        }}/>
            </div>
          </div>
        </div>

        {/* Confirmation Status Banner */}
        {challenge.status === "completed" && (<div className="p-4 rounded-2xl bg-card border border-card-border flex flex-wrap items-center justify-between gap-3 text-xs shadow-sm">
            <div className="flex items-center space-x-4">
              <span className="text-muted-foreground font-medium">Mutual Confirmations:</span>
              <span className={`flex items-center space-x-1 ${challenge.creatorConfirmed ? "text-mint font-semibold" : "text-muted-foreground"}`}>
                {challenge.creatorConfirmed ? (<Check className="w-3.5 h-3.5"/>) : (<Clock className="w-3.5 h-3.5"/>)}
                <span>{challenge.creatorNickname}</span>
              </span>
              <span className={`flex items-center space-x-1 ${challenge.opponentConfirmed ? "text-mint font-semibold" : "text-muted-foreground"}`}>
                {challenge.opponentConfirmed ? (<Check className="w-3.5 h-3.5"/>) : (<Clock className="w-3.5 h-3.5"/>)}
                <span>{challenge.opponentNickname}</span>
              </span>
            </div>

            {hasConfirmed && (<span className="text-mint font-display font-bold">✓ You confirmed this result</span>)}
          </div>)}

        {/* Actions Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-card-border">
          <div className="flex items-center space-x-2">
            <button onClick={() => setShowReportModal(true)} className="px-4 py-2.5 rounded-xl bg-card hover:bg-muted text-foreground text-xs font-display font-bold flex items-center space-x-1.5 transition border border-card-border shadow-sm cursor-pointer">
              <FileText className="w-3.5 h-3.5 text-primary"/>
              <span>Full Duel Report</span>
            </button>

            {(challenge.status === "completed" || challenge.status === "draw") && (<>
                <button onClick={() => setShowWinModal(true)} className="px-4 py-2.5 rounded-xl bg-mint/15 hover:bg-mint/25 text-mint text-xs font-display font-bold flex items-center space-x-1.5 transition border border-mint/30 cursor-pointer">
                  <Trophy className="w-3.5 h-3.5 text-energy"/>
                  <span>Win Celebration</span>
                </button>
                <button onClick={handleRematch} className="px-4 py-2.5 rounded-xl bg-primary hover:opacity-95 text-primary-foreground text-xs font-display font-bold transition flex items-center space-x-1.5 cursor-pointer shadow-sm">
                  <RotateCcw className="w-3.5 h-3.5"/>
                  <span>Rematch</span>
                </button>
              </>)}
          </div>

          {/* Confirm and Dispute Buttons */}
          {challenge.status === "completed" && !hasConfirmed && (<div className="flex items-center space-x-2">
              <button disabled={confirming} onClick={() => setShowDisputeModal(true)} className="px-4 py-2 rounded-xl bg-supportive-bg hover:bg-muted border border-supportive-border text-supportive-text font-semibold text-xs transition cursor-pointer">
                Dispute Result
              </button>
              <button disabled={confirming} onClick={() => handleConfirmResult("CONFIRM")} className="px-5 py-2 rounded-xl bg-mint hover:opacity-95 text-mint-foreground font-display font-bold text-xs shadow-sm transition flex items-center space-x-1.5 cursor-pointer">
                <Check className="w-3.5 h-3.5"/>
                <span>Confirm Result</span>
              </button>
            </div>)}
        </div>
      </div>

      {/* Dispute Modal */}
      {showDisputeModal && (<div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md glass-panel bg-card border border-card-border rounded-3xl p-6 sm:p-7 space-y-4 shadow-2xl animate-fadeIn">
            <div className="flex items-center space-x-2 text-energy font-display font-bold text-base">
              <AlertTriangle className="w-5 h-5"/>
              <span>Initiate 24-Hour Dispute Pause</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              If you believe a check-in discrepancy occurred, you can request a dispute review.
              Virtual points will be frozen in escrow for 24 hours.
            </p>

            <div className="space-y-1.5">
              <label className="text-xs font-display font-bold text-foreground block">
                Reason for dispute (Optional, max 300 characters):
              </label>
              <textarea rows={3} maxLength={300} value={disputeReason} onChange={(e) => setDisputeReason(e.target.value)} placeholder="e.g. My check-in on Day 5 didn't sync due to campus WiFi disruption..." className="w-full bg-card border border-card-border rounded-2xl p-3 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition"/>
            </div>

            <div className="flex space-x-3 pt-2">
              <button type="button" onClick={() => setShowDisputeModal(false)} className="flex-1 py-2.5 rounded-xl bg-muted hover:bg-muted/80 text-foreground text-xs font-semibold cursor-pointer">
                Cancel
              </button>
              <button type="button" disabled={confirming} onClick={() => handleConfirmResult("DISPUTE", disputeReason)} className="flex-1 py-2.5 rounded-xl bg-energy hover:opacity-95 text-white text-xs font-display font-bold transition shadow-sm cursor-pointer">
                Submit Dispute
              </button>
            </div>
          </div>
        </div>)}

      {/* Win Modal */}
      {showWinModal && (<WinMomentModal challenge={challenge} currentUsername={user.nickname} onClose={() => setShowWinModal(false)} onViewReport={() => {
                setShowWinModal(false);
                setShowReportModal(true);
            }} onRematch={handleRematch} onSendWellPlayed={(opp) => showToast(`Encouraging note sent to ${opp}!`, "success")}/>)}

      {/* Report Modal */}
      {showReportModal && (<ChallengeReportModal challenge={challenge} onClose={() => setShowReportModal(false)} onRematch={handleRematch}/>)}
    </div>);
}
