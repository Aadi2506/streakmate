import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { DashboardTab } from "@/components/DashboardTab";
import { WinMomentModal } from "@/components/WinMomentModal";
import { ChallengeReportModal } from "@/components/ChallengeReportModal";
import { useAppSession } from "@/context/AppContext";
import { apiClient } from "@/lib/apiClient";
import { mapChallengeResponseToChallenge } from "@/lib/challengeMapper";
export default function DashboardPage() {
    const navigate = useNavigate();
    const { user, streak, openCheckIn, openSOS } = useAppSession();
    const [loading, setLoading] = useState(true);
    const [checkIns, setCheckIns] = useState([]);
    const [challenges, setChallenges] = useState([]);
    // Modals for challenges
    const [selectedWinChallenge, setSelectedWinChallenge] = useState(null);
    const [selectedReportChallenge, setSelectedReportChallenge] = useState(null);
    const loadData = useCallback(async () => {
        try {
            const [checkInsRes, challengesRes] = await Promise.all([
                apiClient.get("/api/checkins"),
                apiClient.get("/api/challenges"),
            ]);
            if (Array.isArray(checkInsRes)) {
                const mapped = checkInsRes.map((c) => ({
                    id: c.id,
                    date: c.date,
                    status: (c.status.toLowerCase() === "on_track" ? "on_track" : "slipped"),
                    privateNote: c.note || undefined,
                    createdAt: c.createdAt,
                }));
                setCheckIns(mapped);
            }
            if (Array.isArray(challengesRes)) {
                const mappedCh = challengesRes.map((c) => mapChallengeResponseToChallenge(c, user.id));
                setChallenges(mappedCh);
            }
        }
        catch {
            // ignore
        }
        finally {
            setLoading(false);
        }
    }, [user.id]);
    useEffect(() => {
        loadData();
    }, [loadData]);
    const handleRematch = async (oldChallenge) => {
        setSelectedWinChallenge(null);
        setSelectedReportChallenge(null);
        navigate("/challenges");
    };
    const handleSendWellPlayed = (opponentNickname) => {
        alert(`Encouragement delivered to ${opponentNickname}: "Well played mate!" (+2 points)`);
    };
    const handleNavigateTab = (tab) => {
        switch (tab) {
            case "challenge":
                navigate("/challenges");
                break;
            case "sos":
                openSOS();
                break;
            case "friends":
                navigate("/friends");
                break;
            case "focus":
                navigate("/focus");
                break;
            case "education":
            case "helpline":
                navigate("/education");
                break;
            case "store":
                navigate("/store");
                break;
            case "settings":
                navigate("/settings");
                break;
            case "admin":
                navigate("/admin");
                break;
            default:
                break;
        }
    };
    if (loading) {
        return (<div className="py-20 flex flex-col items-center justify-center text-muted-foreground space-y-3">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin"/>
        <span className="text-xs font-medium">Loading your habit dashboard...</span>
      </div>);
    }
    const activeChallenge = challenges.find((c) => c.status === "active");
    const completedChallenge = challenges.find((c) => c.status === "completed" || c.status === "draw");
    return (<>
      <DashboardTab user={user} streak={streak} checkIns={checkIns} activeChallenge={activeChallenge} completedChallenge={completedChallenge} onOpenCheckIn={openCheckIn} onOpenSOS={openSOS} onNavigateTab={handleNavigateTab} onOpenWinMoment={(ch) => setSelectedWinChallenge(ch)} onOpenReport={(ch) => setSelectedReportChallenge(ch)}/>

      {/* Win Moment Modal */}
      {selectedWinChallenge && (<WinMomentModal challenge={selectedWinChallenge} currentUsername={user.nickname} onClose={() => setSelectedWinChallenge(null)} onViewReport={(ch) => {
                setSelectedWinChallenge(null);
                setSelectedReportChallenge(ch);
            }} onRematch={handleRematch} onSendWellPlayed={handleSendWellPlayed}/>)}

      {/* Challenge Report Modal */}
      {selectedReportChallenge && (<ChallengeReportModal challenge={selectedReportChallenge} onClose={() => setSelectedReportChallenge(null)} onRematch={handleRematch}/>)}
    </>);
}
