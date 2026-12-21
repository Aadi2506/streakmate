import React, { useEffect, useState } from "react";
import { apiClient } from "@/lib/apiClient";
import { ProfileForms } from "@/components/profile/ProfileForms";
import { getAvatarEmoji, getInitials } from "@/components/profile/avatarPresets";
import { Flame, Award, CalendarCheck, Coins, Swords, ShieldAlert, Calendar, Mail, AtSign } from "lucide-react";

function formatMemberSince(dateStr) {
  if (!dateStr) return "Recently";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "Recently";
  return d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

export default function ProfilePage() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    let mounted = true;
    apiClient
      .get("/api/users/me")
      .then((res) => {
        if (!mounted) return;
        setUser(res.user);
        setStats(
          res.stats || {
            currentStreak: 0,
            bestStreak: 0,
            totalOnTrackDays: 0,
            pointsBalance: res.user?.pointsBalance ?? 0,
            challengesPlayed: 0,
            challengesWon: 0,
          }
        );
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  if (loading || !user || !stats) {
    return (
      <div className="py-24 flex flex-col items-center justify-center text-muted-foreground space-y-3">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        <span className="text-xs font-display">Loading profile...</span>
      </div>
    );
  }

  const memberSinceText = formatMemberSince(user.createdAt);
  const avatarEmoji = getAvatarEmoji(user.avatarKey);
  const initials = getInitials(user.name);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8 text-slate-100">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 p-6 sm:p-8 shadow-2xl shadow-black/40">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-72 h-72 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
        <div className="relative flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
          <div className="relative flex-shrink-0">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-gradient-to-tr from-emerald-600/30 via-slate-800 to-teal-500/30 p-1 border-2 border-emerald-500/40 flex items-center justify-center">
              <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center text-4xl sm:text-5xl select-none">
                {avatarEmoji || initials}
              </div>
            </div>
          </div>
          <div className="flex-1 space-y-2">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">{user.name}</h1>
              {user.role === "ADMIN" && (
                <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs px-2.5 py-0.5 rounded-full font-semibold inline-flex items-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  ADMIN
                </span>
              )}
            </div>
            <div className="flex items-center justify-center sm:justify-start text-sm">
              {user.nickname ? (
                <span className="inline-flex items-center space-x-1 font-mono text-emerald-400 font-medium bg-emerald-950/40 border border-emerald-500/20 px-2 py-0.5 rounded-md">
                  <AtSign className="w-3.5 h-3.5" />
                  <span>{user.nickname}</span>
                </span>
              ) : (
                <span className="text-slate-400 italic text-xs">No nickname set - visible to friends</span>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-slate-400 pt-2">
              <span className="inline-flex items-center space-x-1.5">
                <Mail className="w-3.5 h-3.5 text-slate-500" />
                <span>{user.email}</span>
              </span>
              <span className="inline-flex items-center space-x-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                <span>Member since {memberSinceText}</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 px-1">
          Activity &amp; Discipline Overview
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {[
            { label: "Current Streak", value: stats.currentStreak, unit: "days", Icon: Flame, color: "text-amber-400 bg-amber-500/10 border-amber-500/20" },
            { label: "Best Streak", value: stats.bestStreak, unit: "days", Icon: Award, color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" },
            { label: "Total On-Track", value: stats.totalOnTrackDays, unit: "days", Icon: CalendarCheck, color: "text-teal-400 bg-teal-500/10 border-teal-500/20" },
            { label: "Points Balance", value: stats.pointsBalance.toLocaleString(), unit: "pts", Icon: Coins, color: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20" },
            { label: "Challenges Won", value: stats.challengesWon, unit: `/ ${stats.challengesPlayed} played`, Icon: Swords, color: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20" },
          ].map(({ label, value, unit, Icon, color }) => (
            <div key={label} className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col justify-between">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-medium">{label}</span>
                <div className={`w-7 h-7 rounded-lg border flex items-center justify-center ${color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div>
                <span className="text-2xl font-bold text-white tracking-tight">{value}</span>
                <span className="text-xs text-slate-400 ml-1">{unit}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <ProfileForms initialUser={user} initialStats={stats} />
    </div>
  );
}
