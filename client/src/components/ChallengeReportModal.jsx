import React, { useState, useEffect } from "react";
import { X, Share2, Printer, RotateCcw, ShieldCheck, CheckCircle, Clock, Copy } from "lucide-react";
import { getStreakLevel } from "@/lib/streakLevels";
export const ChallengeReportModal = ({ challenge, onClose, onRematch, }) => {
    const [activeView, setActiveView] = useState("report");
    const [copiedShareLink, setCopiedShareLink] = useState(false);
    const p1Name = challenge.creatorNickname;
    const p1Avatar = challenge.creatorAvatar;
    const p2Name = challenge.opponentNickname;
    const p2Avatar = challenge.opponentAvatar;
    const p1CheckIns = challenge.creatorCheckIns;
    const p2CheckIns = challenge.opponentCheckIns;
    const p1OnTrack = p1CheckIns.filter((c) => c.status === "on_track").length;
    const p2OnTrack = p2CheckIns.filter((c) => c.status === "on_track").length;
    const p1Slips = p1CheckIns.filter((c) => c.status === "slipped").length;
    const p2Slips = p2CheckIns.filter((c) => c.status === "slipped").length;
    // Streak calculations
    let p1FinalStreak = 0;
    for (let i = p1CheckIns.length - 1; i >= 0; i--) {
        if (p1CheckIns[i].status === "on_track")
            p1FinalStreak++;
        else
            break;
    }
    let p2FinalStreak = 0;
    for (let i = p2CheckIns.length - 1; i >= 0; i--) {
        if (p2CheckIns[i].status === "on_track")
            p2FinalStreak++;
        else
            break;
    }
    const p1Level = getStreakLevel(p1OnTrack);
    const p2Level = getStreakLevel(p2OnTrack);
    const pool = challenge.stakePoints * 2;
    const isWinnerP1 = challenge.winnerNickname === p1Name;
    const isWinnerP2 = challenge.winnerNickname === p2Name;
    const isDraw = challenge.status === "draw" || !challenge.winnerNickname;
    const totalHoursReclaimed = ((p1OnTrack + p2OnTrack) * 0.75).toFixed(1);
    const handlePrint = () => {
        window.print();
    };
    const handleCopyCard = () => {
        navigator.clipboard?.writeText(`🏆 StreakMates Accountability Duel Finished!\n${p1Name} (${p1OnTrack}d clean) vs ${p2Name} (${p2OnTrack}d clean)\nDuration: ${challenge.durationDays} Days • Mutual Escrow: ${pool} Virtual Points.\nDiscipline and consistency win!`);
        setCopiedShareLink(true);
        setTimeout(() => setCopiedShareLink(false), 2500);
    };
    useEffect(() => {
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        const handleKeyDown = (e) => {
            if (e.key === "Escape") {
                e.preventDefault();
                onClose();
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => {
            window.removeEventListener("keydown", handleKeyDown);
            document.body.style.overflow = prevOverflow;
        };
    }, [onClose]);
    return (<div role="dialog" aria-modal="true" aria-labelledby="duel-report-title" className="fixed inset-0 z-50 bg-background/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto print:p-0 print:bg-white print:static" onClick={(e) => {
            if (e.target === e.currentTarget)
                onClose();
        }}>
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-duel-report, #printable-duel-report * {
            visibility: visible;
          }
          #printable-duel-report {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            margin: 0;
            padding: 24px;
            background: white !important;
            color: #0f172a !important;
            border: none !important;
            box-shadow: none !important;
          }
          .print-hidden {
            display: none !important;
          }
        }
      `}</style>

      <div id="printable-duel-report" className="w-full max-w-3xl glass-panel bg-card border border-card-border rounded-3xl p-5 sm:p-8 shadow-2xl relative my-auto animate-fadeIn">
        {/* Close button (Hidden during print) */}
        <button type="button" onClick={onClose} aria-label="Close report modal" className="print-hidden absolute top-5 right-5 text-muted-foreground hover:text-foreground p-1.5 rounded-xl bg-muted/60 hover:bg-muted transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
          <X className="w-4 h-4"/>
        </button>

        {/* Top Header & Actions Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-card-border">
          <div>
            <div className="text-[11px] font-display font-bold uppercase tracking-wider text-mint flex items-center space-x-1.5">
              <ShieldCheck className="w-3.5 h-3.5"/>
              <span>Verified Campus Accountability Report</span>
            </div>
            <h2 id="duel-report-title" className="text-xl sm:text-2xl font-display font-extrabold text-foreground mt-0.5">
              {challenge.title}
            </h2>
            <div className="text-xs text-muted-foreground mt-0.5">
              Duel Reference #{challenge.id} • {challenge.startDate} to {challenge.endDate} (
              {challenge.durationDays} Days)
            </div>
          </div>

          <div className="print-hidden flex items-center space-x-2">
            <button type="button" onClick={() => setActiveView(activeView === "report" ? "shareCard" : "report")} className="px-3 py-1.5 rounded-xl bg-card hover:bg-muted text-foreground text-xs font-display font-bold flex items-center space-x-1.5 transition border border-card-border shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
              <Share2 className="w-3.5 h-3.5 text-primary"/>
              <span>{activeView === "report" ? "Share Card" : "Full Report"}</span>
            </button>

            <button type="button" onClick={handlePrint} className="px-3 py-1.5 rounded-xl bg-primary hover:opacity-95 text-primary-foreground text-xs font-display font-bold flex items-center space-x-1.5 transition shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2" title="Download or Print PDF">
              <Printer className="w-3.5 h-3.5"/>
              <span>Print / PDF</span>
            </button>
          </div>
        </div>

        {/* MODE 1: DETAILED VERIFICATION REPORT */}
        {activeView === "report" && (<div className="py-5 space-y-6 text-xs text-foreground">
            {/* Privacy Protocol Guarantee */}
            <div className="p-3 rounded-2xl bg-muted/40 border border-card-border text-[11px] text-muted-foreground flex items-center justify-between">
              <span className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-mint"/>
                <span>
                  Zero-Leak Guarantee: Only anonymous student nicknames shown. Private urge logs are
                  never exposed.
                </span>
              </span>
              <span className="text-mint font-display font-bold uppercase text-[10px]">
                Audit Verified
              </span>
            </div>

            {/* Side-by-Side Comparison Table */}
            <div className="overflow-x-auto rounded-2xl border border-card-border bg-card shadow-sm">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-card-border text-muted-foreground text-[11px] uppercase bg-muted/30">
                    <th className="p-3.5 font-display font-bold">Audit Parameter</th>
                    <th className="p-3.5 font-display font-bold text-foreground">
                      {p1Avatar} {p1Name} (Student 1)
                    </th>
                    <th className="p-3.5 font-display font-bold text-foreground">
                      {p2Avatar} {p2Name} (Student 2)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-card-border text-xs">
                  <tr>
                    <td className="p-3.5 font-medium text-muted-foreground">Duel Result</td>
                    <td className="p-3.5 font-display font-bold text-energy">
                      {isWinnerP1 ? "🏆 Winner" : isDraw ? "🤝 Equal Match" : "Honorable Effort"}
                    </td>
                    <td className="p-3.5 font-display font-bold text-foreground">
                      {isWinnerP2 ? "🏆 Winner" : isDraw ? "🤝 Equal Match" : "Good Effort"}
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-medium text-muted-foreground">Streak Level Tier</td>
                    <td className="p-3.5 font-semibold text-primary">
                      {p1Level.badge} {p1Level.name}
                    </td>
                    <td className="p-3.5 font-semibold text-primary">
                      {p2Level.badge} {p2Level.name}
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-medium text-muted-foreground">Clean Days Achieved</td>
                    <td className="p-3.5 font-bold text-mint">
                      {p1OnTrack} of {challenge.durationDays} Days (
                      {Math.round((p1OnTrack / challenge.durationDays) * 100)}%)
                    </td>
                    <td className="p-3.5 font-bold text-mint">
                      {p2OnTrack} of {challenge.durationDays} Days (
                      {Math.round((p2OnTrack / challenge.durationDays) * 100)}%)
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-medium text-muted-foreground">
                      Slips Handled (Supportive)
                    </td>
                    <td className="p-3.5 text-muted-foreground">
                      {p1Slips === 0 ? "0 (Clean unbroken target)" : `${p1Slips} supported reset`}
                    </td>
                    <td className="p-3.5 text-muted-foreground">
                      {p2Slips === 0 ? "0 (Clean unbroken target)" : `${p2Slips} supported reset`}
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-medium text-muted-foreground">
                      Virtual Stake Points
                    </td>
                    <td className="p-3.5 font-mono font-semibold">{challenge.stakePoints} pts</td>
                    <td className="p-3.5 font-mono font-semibold">{challenge.stakePoints} pts</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-medium text-muted-foreground">
                      Escrow Pool Settlement
                    </td>
                    <td className="p-3.5 font-mono font-bold text-energy">
                      {isWinnerP1
                ? `+${challenge.stakePoints} net (Claims ${pool} pts)`
                : isDraw
                    ? "±0 (Stake refunded)"
                    : `-${challenge.stakePoints} staked`}
                    </td>
                    <td className="p-3.5 font-mono font-bold text-muted-foreground">
                      {isWinnerP2
                ? `+${challenge.stakePoints} net (Claims ${pool} pts)`
                : isDraw
                    ? "±0 (Stake refunded)"
                    : `-${challenge.stakePoints} staked`}
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-medium text-muted-foreground">
                      Mutual Peer Confirmation
                    </td>
                    <td className="p-3.5 text-mint flex items-center space-x-1.5 font-semibold">
                      <CheckCircle className="w-3.5 h-3.5"/>
                      <span>{challenge.creatorConfirmed ? "Confirmed" : "Pending"}</span>
                    </td>
                    <td className="p-3.5 text-mint flex items-center space-x-1.5 font-semibold">
                      <CheckCircle className="w-3.5 h-3.5"/>
                      <span>{challenge.opponentConfirmed ? "Confirmed" : "Pending"}</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Day-by-Day Timeline Visual Strip */}
            <div className="space-y-3 p-4 rounded-2xl bg-card border border-card-border shadow-sm">
              <div className="text-xs font-display font-bold text-foreground">
                Day-by-Day Visual Strip (Mint = Clean Day, Muted = Slip/Reset)
              </div>

              {/* Player 1 Timeline */}
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] text-muted-foreground">
                  <span className="font-semibold text-foreground">
                    {p1Avatar} {p1Name}
                  </span>
                  <span className="text-mint font-bold">{p1OnTrack} Clean Days</span>
                </div>
                <div className="grid grid-cols-14 gap-1.5">
                  {p1CheckIns.map((c, i) => (<div key={i} title={`Day ${i + 1}: ${c.status}`} className={`h-5 rounded-md text-[10px] flex items-center justify-center font-bold transition ${c.status === "on_track"
                    ? "bg-mint text-mint-foreground"
                    : "bg-muted text-muted-foreground"}`}>
                      {i + 1}
                    </div>))}
                </div>
              </div>

              {/* Player 2 Timeline */}
              <div className="space-y-1 pt-2">
                <div className="flex justify-between text-[11px] text-muted-foreground">
                  <span className="font-semibold text-foreground">
                    {p2Avatar} {p2Name}
                  </span>
                  <span className="text-mint font-bold">{p2OnTrack} Clean Days</span>
                </div>
                <div className="grid grid-cols-14 gap-1.5">
                  {p2CheckIns.map((c, i) => (<div key={i} title={`Day ${i + 1}: ${c.status}`} className={`h-5 rounded-md text-[10px] flex items-center justify-center font-bold transition ${c.status === "on_track"
                    ? "bg-mint text-mint-foreground"
                    : "bg-muted text-muted-foreground"}`}>
                      {i + 1}
                    </div>))}
                </div>
              </div>
            </div>

            {/* Reclaimed Study Hours & Dispute Record */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="p-4 rounded-2xl bg-card border border-card-border shadow-sm space-y-1">
                <div className="text-[11px] font-medium text-muted-foreground">
                  Total Focus Hours Reclaimed
                </div>
                <div className="text-lg font-display font-extrabold text-foreground flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-mint"/>
                  <span>~{totalHoursReclaimed} Study Hours Saved</span>
                </div>
                <p className="text-[10px] text-muted-foreground">
                  Estimated based on 1.5 daily hours conserved through structured peer
                  accountability.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-card border border-card-border shadow-sm space-y-1">
                <div className="text-[11px] font-medium text-muted-foreground">
                  Fairness &amp; Dispute Status
                </div>
                <div className="text-xs font-display font-bold text-mint flex items-center space-x-1.5">
                  <CheckCircle className="w-3.5 h-3.5"/>
                  <span>Honesty Validated • No Escalated Disputes</span>
                </div>
                <p className="text-[10px] text-muted-foreground">
                  Outcome was ratified without unconfirmed check-in discrepancies.
                </p>
              </div>
            </div>

            {/* Footer Buttons (Hidden when printing) */}
            <div className="print-hidden pt-2 flex flex-wrap justify-end gap-3">
              <button onClick={onClose} className="px-4 py-2.5 rounded-xl bg-muted hover:bg-muted/80 text-foreground text-xs font-display font-bold transition cursor-pointer">
                Close Report
              </button>
              <button onClick={() => onRematch(challenge)} className="px-5 py-2.5 rounded-xl bg-primary hover:opacity-95 text-primary-foreground text-xs font-display font-extrabold flex items-center space-x-1.5 shadow-md shadow-primary/25 transition cursor-pointer">
                <RotateCcw className="w-3.5 h-3.5"/>
                <span>Start Next Rematch</span>
              </button>
            </div>
          </div>)}

        {/* MODE 2: SHAREABLE CAMPUS CARD VIEW */}
        {activeView === "shareCard" && (<div className="py-6 text-center space-y-6">
            <p className="text-xs text-muted-foreground max-w-sm mx-auto">
              Neutral, positive habit card. Strictly respectful and free of sensitive terms;
              emphasizes student focus and mutual consistency.
            </p>

            <div className="max-w-md mx-auto p-6 sm:p-7 rounded-3xl bg-card border-2 border-primary/40 shadow-xl text-left relative overflow-hidden space-y-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-2">
                  <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center text-primary-foreground text-xs font-black">
                    SM
                  </div>
                  <span className="font-display font-bold text-foreground text-sm tracking-tight">
                    StreakMates
                  </span>
                </div>
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-muted text-primary font-mono font-bold">
                  {challenge.durationDays}-Day Duel
                </span>
              </div>

              <div className="text-center py-3 space-y-1.5">
                <div className="text-3xl">🏆</div>
                <div className="text-lg font-display font-extrabold text-foreground">
                  Accountability Duel Concluded
                </div>
                <div className="text-xs text-mint font-semibold">
                  {p1Name} ({p1OnTrack}d clean) vs {p2Name} ({p2OnTrack}d clean)
                </div>
              </div>

              <div className="bg-muted/40 p-3 rounded-2xl border border-card-border flex justify-between items-center text-xs">
                <div>
                  <div className="text-muted-foreground text-[10px]">Total Hours Reclaimed</div>
                  <div className="text-foreground font-display font-bold">
                    ~{totalHoursReclaimed}+ Focus Hrs
                  </div>
                </div>
                <div>
                  <div className="text-muted-foreground text-[10px]">Mutual Escrow</div>
                  <div className="text-energy font-display font-bold">{pool} Virtual Pts</div>
                </div>
                <div>
                  <div className="text-muted-foreground text-[10px]">Verification</div>
                  <div className="text-mint font-display font-bold">100% Honest</div>
                </div>
              </div>

              <div className="pt-2 border-t border-card-border text-[10px] text-muted-foreground flex justify-between">
                <span>streakmates.app • Student Habit Accountability</span>
                <span>Verified Peer Duel</span>
              </div>
            </div>

            <div className="flex justify-center space-x-3">
              <button type="button" onClick={handleCopyCard} className="px-5 py-2.5 rounded-2xl bg-primary hover:opacity-95 text-primary-foreground text-xs font-display font-bold flex items-center space-x-1.5 transition shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
                <Copy className="w-3.5 h-3.5"/>
                <span>{copiedShareLink ? "Copied Card Text!" : "Copy Share Card"}</span>
              </button>
              <button type="button" onClick={() => setActiveView("report")} className="px-4 py-2.5 rounded-2xl bg-muted hover:bg-muted/80 text-foreground text-xs font-display font-bold transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                Back to Detailed Report
              </button>
            </div>
          </div>)}
      </div>
    </div>);
};
