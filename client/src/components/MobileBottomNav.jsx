import React from "react";
import { Flame, Swords, CalendarCheck, Users, User } from "lucide-react";
export const MobileBottomNav = ({ activeTab, onNavigate, onOpenCheckIn, }) => {
    const isTabActive = (tabKey) => {
        if (tabKey === "dashboard")
            return activeTab === "dashboard";
        if (tabKey === "challenge")
            return activeTab === "challenge" || activeTab === "challenges";
        if (tabKey === "friends")
            return activeTab === "friends";
        if (tabKey === "profile")
            return activeTab === "profile" || activeTab === "settings";
        return false;
    };
    return (<div className="fixed bottom-0 left-0 right-0 z-40 md:hidden pointer-events-none px-3 pb-[max(env(safe-area-inset-bottom,0px),0.75rem)] pt-1">
      <nav aria-label="Mobile Navigation" className="pointer-events-auto max-w-md mx-auto rounded-3xl glass-panel bg-card/90 dark:bg-card/85 backdrop-blur-xl border border-card-border/80 shadow-2xl shadow-black/40 px-3 py-2 flex items-center justify-around relative">
        {/* Dashboard */}
        <button type="button" onClick={() => onNavigate("dashboard")} aria-label="Dashboard" aria-current={isTabActive("dashboard") ? "page" : undefined} className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-2xl transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-energy ${isTabActive("dashboard")
            ? "text-energy font-semibold"
            : "text-muted-foreground hover:text-foreground"}`}>
          <div className="relative">
            <Flame className={`w-5 h-5 transition-transform duration-200 ${isTabActive("dashboard") ? "scale-110 fill-energy/20" : ""}`}/>
            {isTabActive("dashboard") && (<span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-energy glow-energy"/>)}
          </div>
          <span className="text-[10px] mt-1 tracking-tight">Home</span>
        </button>

        {/* 1-on-1 Duels */}
        <button type="button" onClick={() => onNavigate("challenge")} aria-label="1-on-1 Duels" aria-current={isTabActive("challenge") ? "page" : undefined} className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-2xl transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${isTabActive("challenge")
            ? "text-primary font-semibold"
            : "text-muted-foreground hover:text-foreground"}`}>
          <div className="relative">
            <Swords className={`w-5 h-5 transition-transform duration-200 ${isTabActive("challenge") ? "scale-110" : ""}`}/>
            {isTabActive("challenge") && (<span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-primary glow-primary"/>)}
          </div>
          <span className="text-[10px] mt-1 tracking-tight">Duels</span>
        </button>

        {/* Elevated Center Check-In Button */}
        <div className="relative -top-4 flex flex-col items-center">
          <button type="button" onClick={onOpenCheckIn} aria-label="Daily Check In" className="w-13 h-13 p-3.5 rounded-full bg-gradient-to-tr from-mint to-cyan-highlight text-slate-950 shadow-lg shadow-mint/30 hover:shadow-mint/50 active:scale-95 transition-all duration-200 border-2 border-background flex items-center justify-center group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint focus-visible:ring-offset-2">
            <CalendarCheck className="w-6 h-6 stroke-[2.2] group-hover:scale-110 transition-transform duration-200"/>
          </button>
          <span className="text-[10px] font-bold text-mint tracking-tight mt-0.5">Check In</span>
        </div>

        {/* Friends */}
        <button type="button" onClick={() => onNavigate("friends")} aria-label="Friends" aria-current={isTabActive("friends") ? "page" : undefined} className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-2xl transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-highlight ${isTabActive("friends")
            ? "text-cyan-highlight font-semibold"
            : "text-muted-foreground hover:text-foreground"}`}>
          <div className="relative">
            <Users className={`w-5 h-5 transition-transform duration-200 ${isTabActive("friends") ? "scale-110" : ""}`}/>
            {isTabActive("friends") && (<span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-cyan-highlight"/>)}
          </div>
          <span className="text-[10px] mt-1 tracking-tight">Friends</span>
        </button>

        {/* Profile */}
        <button type="button" onClick={() => onNavigate("profile")} aria-label="Profile" aria-current={isTabActive("profile") ? "page" : undefined} className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-2xl transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-highlight ${isTabActive("profile")
            ? "text-pink-highlight font-semibold"
            : "text-muted-foreground hover:text-foreground"}`}>
          <div className="relative">
            <User className={`w-5 h-5 transition-transform duration-200 ${isTabActive("profile") ? "scale-110" : ""}`}/>
            {isTabActive("profile") && (<span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-pink-highlight"/>)}
          </div>
          <span className="text-[10px] mt-1 tracking-tight">Profile</span>
        </button>
      </nav>
    </div>);
};
