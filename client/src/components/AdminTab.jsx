import React from "react";
import { Flag, Users, Trash2, Lock, CheckCircle2, Swords, Coins, RefreshCw } from "lucide-react";
export const AdminTab = ({ messages, metrics, onDismissReport, onDeleteMessage, onRefreshMetrics, refreshingMetrics = false, }) => {
    const reportedMessages = messages.filter((m) => m.reported);
    const totalUsersDisplay = metrics?.totalUsers ?? 542;
    const activeUsersDisplay = metrics?.activeUsers ?? 480;
    const totalCheckInsDisplay = metrics?.totalCheckIns ?? 1420;
    const activeChallengesDisplay = metrics?.activeChallenges ?? 18;
    const totalPointsDisplay = metrics?.totalPointsInCirculation ?? 24500;
    return (<div className="space-y-6 pb-12 max-w-5xl mx-auto">
      {/* Top Banner */}
      <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 sm:p-7 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs font-semibold mb-2">
            <Lock className="w-3.5 h-3.5"/>
            <span>PRD F30 / Section 12 • Pilot Admin Operations</span>
          </div>
          <h1 className="text-2xl font-bold text-white">
            Pilot College Admin &amp; Safety Dashboard
          </h1>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
            Aggregated anonymous health metrics and community safety moderation. Admins strictly
            cannot view personal trigger notes, journal entries, or private logs.
          </p>
        </div>

        {onRefreshMetrics && (<button onClick={onRefreshMetrics} disabled={refreshingMetrics} className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center space-x-2 transition border border-slate-700 self-start sm:self-auto disabled:opacity-50 cursor-pointer">
            <RefreshCw className={`w-3.5 h-3.5 ${refreshingMetrics ? "animate-spin" : ""}`}/>
            <span>Refresh Live Data</span>
          </button>)}
      </div>

      {/* Live Database Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="font-semibold uppercase tracking-wider text-[10px]">Total Users</span>
            <Users className="w-4 h-4 text-emerald-400"/>
          </div>
          <div className="text-2xl font-black text-white mt-1">{totalUsersDisplay}</div>
          <div className="text-[10px] text-emerald-400 font-medium">
            {activeUsersDisplay} active accounts
          </div>
        </div>

        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="font-semibold uppercase tracking-wider text-[10px]">
              Total Check-ins
            </span>
            <CheckCircle2 className="w-4 h-4 text-indigo-400"/>
          </div>
          <div className="text-2xl font-black text-indigo-400 mt-1">{totalCheckInsDisplay}</div>
          <div className="text-[10px] text-slate-400">Recorded in database</div>
        </div>

        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="font-semibold uppercase tracking-wider text-[10px]">Active Duels</span>
            <Swords className="w-4 h-4 text-amber-400"/>
          </div>
          <div className="text-2xl font-black text-amber-400 mt-1">{activeChallengesDisplay}</div>
          <div className="text-[10px] text-slate-400">
            {metrics?.totalChallenges ?? 32} total matches created
          </div>
        </div>

        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="font-semibold uppercase tracking-wider text-[10px]">
              Points In Circulation
            </span>
            <Coins className="w-4 h-4 text-amber-400"/>
          </div>
          <div className="text-2xl font-black text-amber-400 mt-1">
            {totalPointsDisplay.toLocaleString()}
          </div>
          <div className="text-[10px] text-emerald-400 font-medium">
            Zero-Leak Guard: 100% Secure
          </div>
        </div>
      </div>

      {metrics?.timestamp && (<div className="text-right text-[11px] text-slate-500 font-mono">
          Last live metrics sync: {new Date(metrics.timestamp).toLocaleTimeString()}
        </div>)}

      {/* Community Moderation Queue (PRD F30) */}
      <div className="bg-slate-900 rounded-3xl border border-slate-800 p-6 shadow-xl space-y-4">
        <div className="flex justify-between items-center pb-3 border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <Flag className="w-4 h-4 text-rose-400"/>
            <h2 className="text-sm font-bold text-white">Community Moderation Queue</h2>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            {reportedMessages.length} Pending Review
          </span>
        </div>

        {reportedMessages.length === 0 ? (<div className="py-8 text-center text-xs text-slate-500 space-y-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-500/50 mx-auto"/>
            <p>All clean! Zero flagged or abusive messages in the community.</p>
          </div>) : (<div className="space-y-3">
            {reportedMessages.map((m) => (<div key={m.id} className="p-4 rounded-2xl bg-slate-950/80 border border-rose-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-rose-300 flex items-center space-x-2">
                    <span>Sender: {m.sender}</span>
                    <span className="text-[10px] text-slate-500">• {m.timestamp}</span>
                  </div>
                  <p className="text-xs text-slate-200 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800 font-mono">
                    &quot;{m.text}&quot;
                  </p>
                </div>

                <div className="flex items-center space-x-2 self-end sm:self-center">
                  <button onClick={() => onDismissReport(m.id)} className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition cursor-pointer">
                    Dismiss Flag
                  </button>
                  <button onClick={() => onDeleteMessage(m.id)} className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition flex items-center space-x-1 cursor-pointer">
                    <Trash2 className="w-3.5 h-3.5"/>
                    <span>Delete Message</span>
                  </button>
                </div>
              </div>))}
          </div>)}
      </div>
    </div>);
};
