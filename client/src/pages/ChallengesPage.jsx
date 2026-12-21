import React, { useState, useEffect, useCallback } from "react";
import { ChallengeTab } from "@/components/ChallengeTab";
import { WinMomentModal } from "@/components/WinMomentModal";
import { ChallengeReportModal } from "@/components/ChallengeReportModal";
import { useAppSession } from "@/context/AppContext";
import { apiClient, ApiClientError } from "@/lib/apiClient";
import { mapChallengeResponseToChallenge } from "@/lib/challengeMapper";
import { CheckCircle2, AlertCircle, X } from "lucide-react";
import { SoundService } from "@/lib/audio";
export default function ChallengesPage() {
    const { user, refreshUser } = useAppSession();
    const [loading, setLoading] = useState(true);
    const [challenges, setChallenges] = useState([]);
    const [friends, setFriends] = useState([]);
    const [selectedWinChallenge, setSelectedWinChallenge] = useState(null);
    const [selectedReportChallenge, setSelectedReportChallenge] = useState(null);
    const [toast, setToast] = useState(null);
    const showToast = useCallback((message, type = "success") => {
        setToast({ id: `${Date.now()}`, type, message });
        setTimeout(() => {
            setToast((current) => (current?.message === message ? null : current));
        }, 4000);
    }, []);
    const loadData = useCallback(async () => {
        try {
            const [challengesRes, friendsRes] = await Promise.all([
                apiClient.get("/api/challenges"),
                apiClient.get("/api/friends"),
            ]);
            if (Array.isArray(challengesRes)) {
                setChallenges(challengesRes.map((c) => mapChallengeResponseToChallenge(c, user.id)));
            }
            if (Array.isArray(friendsRes)) {
                const mappedFriends = friendsRes
                    .filter((f) => f.status === "ACCEPTED")
                    .map((f) => ({
                    id: f.id,
                    friendshipId: f.friendshipId,
                    status: "ACCEPTED",
                    nickname: f.nickname || f.name,
                    avatar: "🎓",
                    currentStreak: f.currentStreak || 0,
                    lastActive: f.lastActive
                        ? new Date(f.lastActive).toLocaleDateString()
                        : "Active recently",
                    statusToday: f.statusToday?.toUpperCase() === "ON_TRACK"
                        ? "on_track"
                        : f.statusToday?.toUpperCase() === "SLIPPED"
                            ? "slipped"
                            : "pending",
                }));
                setFriends(mappedFriends);
            }
        }
        catch (err) {
            if (err instanceof ApiClientError) {
                showToast(err.message, "error");
            }
            else {
                showToast("Failed to load challenges and friends.", "error");
            }
        }
        finally {
            setLoading(false);
        }
    }, [user.id, showToast]);
    useEffect(() => {
        loadData();
    }, [loadData]);
    const handleCreateChallenge = async (opponentId, opponentName, duration, stake) => {
        try {
            await apiClient.post("/api/challenges", {
                opponentId,
                durationDays: duration,
                stakePoints: stake,
                ageConfirmed: true,
            });
            try {
                SoundService.playCheerChime();
            }
            catch {
                // ignore
            }
            await Promise.all([loadData(), refreshUser()]);
            showToast(`Accountability duel sent to ${opponentName}! ${stake} points reserved in escrow.`, "success");
        }
        catch (err) {
            const message = err instanceof ApiClientError ? err.message : "Failed to create accountability duel.";
            showToast(message, "error");
            throw err instanceof Error ? err : new Error(message);
        }
    };
    const handleRespondChallenge = async (challengeId, action) => {
        try {
            await apiClient.post(`/api/challenges/${challengeId}/respond`, {
                action,
            });
            await Promise.all([loadData(), refreshUser()]);
            if (action === "ACCEPT") {
                try {
                    SoundService.playCheckInSuccess();
                }
                catch {
                    // ignore
                }
                showToast("Duel accepted! Points staked into escrow and duel is now ACTIVE.", "success");
            }
            else if (action === "DECLINE") {
                showToast("Duel request declined. Reserved points refunded to challenger.", "info");
            }
            else {
                showToast("Duel request cancelled. Your reserved points have been refunded.", "info");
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
    };
    const handleResolveDemoChallenge = async (challengeId) => {
        try {
            const res = await apiClient.post(`/api/challenges/${challengeId}/complete`, {});
            await Promise.all([loadData(), refreshUser()]);
            const target = challenges.find((c) => c.id === challengeId);
            if (target) {
                const winnerNickname = res?.winnerId
                    ? res.winnerId === target.creatorId
                        ? target.creatorNickname
                        : target.opponentNickname
                    : undefined;
                setSelectedWinChallenge({
                    ...target,
                    status: res?.winnerId ? "completed" : "draw",
                    winnerId: res?.winnerId ?? undefined,
                    winnerNickname,
                    pointsMoved: res?.pointsMoved ?? target.stakePoints * 2,
                });
            }
            showToast("Duel settled and points distributed!", "success");
        }
        catch (err) {
            if (err instanceof ApiClientError) {
                showToast(err.message, "error");
            }
            else {
                showToast("Failed to complete challenge.", "error");
            }
        }
    };
    const handleRematch = async (oldChallenge) => {
        setSelectedWinChallenge(null);
        setSelectedReportChallenge(null);
        const isCreator = oldChallenge.creatorId
            ? oldChallenge.creatorId === user.id
            : oldChallenge.creatorNickname === user.nickname;
        const oppId = isCreator ? oldChallenge.opponentId : oldChallenge.creatorId;
        const oppName = isCreator ? oldChallenge.opponentNickname : oldChallenge.creatorNickname;
        if (!oppId) {
            showToast("Could not identify opponent for rematch.", "error");
            return;
        }
        try {
            await handleCreateChallenge(oppId, oppName, oldChallenge.durationDays, oldChallenge.stakePoints);
        }
        catch {
            // Error toast already shown in handleCreateChallenge
        }
    };
    if (loading) {
        return (<div className="py-24 flex flex-col items-center justify-center text-muted-foreground space-y-3">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin"/>
        <span className="text-xs font-display">Loading campus challenges...</span>
      </div>);
    }
    return (<div className="relative">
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

      <ChallengeTab challenges={challenges} friends={friends} user={user} onCreateChallenge={handleCreateChallenge} onOpenWinMoment={(ch) => setSelectedWinChallenge(ch)} onOpenReport={(ch) => setSelectedReportChallenge(ch)} onResolveDemoChallenge={handleResolveDemoChallenge} onRespondChallenge={handleRespondChallenge}/>

      {/* Win Moment Modal */}
      {selectedWinChallenge && (<WinMomentModal challenge={selectedWinChallenge} currentUsername={user.nickname} onClose={() => setSelectedWinChallenge(null)} onViewReport={(ch) => {
                setSelectedWinChallenge(null);
                setSelectedReportChallenge(ch);
            }} onRematch={handleRematch} onSendWellPlayed={(opp) => {
                showToast(`Encouraging note sent to ${opp}!`, "success");
            }}/>)}

      {/* Challenge Report Modal */}
      {selectedReportChallenge && (<ChallengeReportModal challenge={selectedReportChallenge} onClose={() => setSelectedReportChallenge(null)} onRematch={handleRematch}/>)}
    </div>);
}
