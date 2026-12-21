import React, { useEffect, useState, useCallback } from "react";
import { Routes, Route, Navigate, Outlet, useNavigate, useLocation } from "react-router-dom";
import { Header } from "@/components/Header";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { PanicScreen } from "@/components/PanicScreen";
import { PinLockModal } from "@/components/PinLockModal";
import { CheckInModal } from "@/components/CheckInModal";
import { UrgeSupportModal } from "@/components/UrgeSupportModal";
import { ToastProvider } from "@/components/ui/toast";
import { apiClient, ApiClientError } from "@/lib/apiClient";
import { AppContext } from "@/context/AppContext";
import { SoundService } from "@/lib/audio";
import { Shield } from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

import LandingPage from "@/pages/LandingPage";
import LoginPage from "@/pages/LoginPage";
import RegisterPage from "@/pages/RegisterPage";
import ForgotPasswordPage from "@/pages/ForgotPasswordPage";
import ResetPasswordPage from "@/pages/ResetPasswordPage";
import DashboardPage from "@/pages/DashboardPage";
import ChallengesPage from "@/pages/ChallengesPage";
import ChallengeDetailPage from "@/pages/ChallengeDetailPage";
import FriendsPage from "@/pages/FriendsPage";
import FocusPage from "@/pages/FocusPage";
import EducationPage from "@/pages/EducationPage";
import StorePage from "@/pages/StorePage";
import SettingsPage from "@/pages/SettingsPage";
import ProfilePage from "@/pages/ProfilePage";
import AdminPage from "@/pages/AdminPage";
import NotFoundPage from "@/pages/NotFoundPage";

const DEFAULT_USER = {
  id: "",
  nickname: "Student",
  avatar: "🐺",
  emailOrPhone: "",
  ageConfirmed: true,
  pinCode: "1234",
  points: 100,
  theme: "slate",
  createdAt: new Date().toISOString(),
  goal: {
    type: "quit_fully",
    targetPerWeek: 0,
    hoursPerDaySaved: 1.5,
    whyNote: "Clear mind, improved sleep, high exam scores.",
    startDate: new Date().toISOString(),
  },
  hasCompletedOnboarding: true,
};

const DEFAULT_STREAK = { currentStreak: 0, bestStreak: 0, totalCleanDays: 0 };

function AuthShell() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary/10 rounded-full blur-3xl pointer-events-none" />
      <header className="relative z-10 border-b border-card-border/70 bg-card/40 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <a href="/" className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-primary to-energy flex items-center justify-center shadow-md shadow-primary/25">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-extrabold text-base tracking-tight">StreakMates</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground font-semibold">
              Discreet
            </span>
          </a>
          <div className="flex items-center space-x-3">
            <span className="text-xs text-muted-foreground hidden sm:inline">Confidential Student Habits</span>
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 relative z-10">
        <Outlet />
      </main>
    </div>
  );
}

function ProtectedAppLayout({ requireAdmin = false }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const [loading, setLoading] = useState(true);
  const [authUser, setAuthUser] = useState(null);
  const [user, setUser] = useState(DEFAULT_USER);
  const [streak, setStreak] = useState(DEFAULT_STREAK);
  const [isPanicMode, setIsPanicMode] = useState(false);
  const [isPinLocked, setIsPinLocked] = useState(false);
  const [showCheckInModal, setShowCheckInModal] = useState(false);
  const [showSOSModal, setShowSOSModal] = useState(false);
  const [friendsList, setFriendsList] = useState([]);

  const fetchUser = useCallback(async () => {
    try {
      const res = await apiClient.get("/api/auth/me");
      const data = res?.user?.user ? res.user.user : res?.user ? res.user : res;
      if (requireAdmin && data?.role !== "ADMIN") {
        navigate("/dashboard", { replace: true });
        return;
      }
      setAuthUser(data);
      setUser((prev) => ({
        ...prev,
        id: data.id || prev.id,
        nickname: data.nickname || data.name || prev.nickname,
        avatar: data.avatarKey || prev.avatar,
        emailOrPhone: data.email || prev.emailOrPhone,
        points: typeof data.pointsBalance === "number" ? data.pointsBalance : prev.points,
        createdAt: data.createdAt || prev.createdAt,
        goal: {
          type: data.goal?.type === "REDUCE" ? "reduce_target" : "quit_fully",
          targetPerWeek: data.goal?.targetPerWeek ?? 0,
          hoursPerDaySaved: prev.goal.hoursPerDaySaved,
          whyNote: prev.goal.whyNote,
          startDate: data.goal?.startDate || prev.goal.startDate,
        },
      }));
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        navigate(`/login?next=${encodeURIComponent(pathname)}`, { replace: true });
      }
    }
  }, [navigate, pathname, requireAdmin]);

  const fetchStreak = useCallback(async () => {
    try {
      const streakData = await apiClient.get("/api/streak");
      setStreak({
        currentStreak: streakData.currentStreak,
        bestStreak: streakData.bestStreak,
        totalCleanDays: streakData.totalCleanDays,
        lastCheckInDate: streakData.lastCheckInDate || undefined,
      });
    } catch {
      // ignore
    }
  }, []);

  const fetchFriends = useCallback(async () => {
    try {
      const friendsData = await apiClient.get("/api/friends");
      if (Array.isArray(friendsData)) {
        setFriendsList(
          friendsData
            .filter((f) => f.status === "ACCEPTED")
            .map((f) => ({
              id: f.id,
              nickname: f.nickname || f.name,
              avatar: "🎓",
              currentStreak: f.currentStreak || 0,
              lastActive: "Active today",
              statusToday: f.statusToday?.toLowerCase() || "pending",
            }))
        );
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    Promise.all([fetchUser(), fetchStreak(), fetchFriends()]).finally(() => {
      if (mounted) setLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, [fetchUser, fetchStreak, fetchFriends]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setIsPanicMode((prev) => !prev);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const handleLogout = async () => {
    try {
      await apiClient.post("/api/auth/logout");
    } catch {
      // ignore
    } finally {
      navigate("/login");
    }
  };

  const handleCheckInSubmit = async (status, mood, triggerTags, note) => {
    try {
      const noteParts = [];
      if (mood) noteParts.push(`Mood: ${mood}`);
      if (triggerTags && triggerTags.length > 0) noteParts.push(`Triggers: ${triggerTags.join(", ")}`);
      if (note && note.trim()) noteParts.push(note.trim());
      await apiClient.post("/api/checkins", {
        status: status === "on_track" ? "ON_TRACK" : "SLIPPED",
        note: noteParts.length > 0 ? noteParts.join(" | ").slice(0, 500) : undefined,
      });
      if (status === "on_track") SoundService.playCheckInSuccess();
      await Promise.all([fetchStreak(), fetchUser()]);
      setShowCheckInModal(false);
    } catch (err) {
      alert(err instanceof ApiClientError ? err.message : "Failed to record check-in.");
    }
  };

  const handleLogSOSWin = async (technique = "10-minute emergency reset routine", before = 4, after = 2, notes) => {
    try {
      await apiClient.post("/api/checkins", {
        status: "ON_TRACK",
        note: `Overcame urge (${technique}): Craving level ${before}/5 -> ${after}/5.${notes ? ` Note: ${notes}` : ""}`.slice(0, 500),
      });
      SoundService.playMilestoneFanfare();
      await Promise.all([fetchStreak(), fetchUser()]);
    } catch {
      // ignore
    }
  };

  const getActiveTab = () => {
    if (pathname.startsWith("/challenges")) return "challenge";
    if (pathname.startsWith("/friends")) return "friends";
    if (pathname.startsWith("/focus")) return "focus";
    if (pathname.startsWith("/education")) return "education";
    if (pathname.startsWith("/store")) return "store";
    if (pathname.startsWith("/settings")) return "settings";
    if (pathname.startsWith("/profile")) return "profile";
    if (pathname.startsWith("/admin")) return "admin";
    return "dashboard";
  };

  const handleNavigateTab = (tab) => {
    if (tab === "sos") return setShowSOSModal(true);
    const map = {
      dashboard: "/dashboard",
      challenge: "/challenges",
      challenges: "/challenges",
      friends: "/friends",
      focus: "/focus",
      education: "/education",
      helpline: "/education",
      store: "/store",
      settings: "/settings",
      profile: "/profile",
      admin: "/admin",
    };
    navigate(map[tab] || "/dashboard");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4 text-muted-foreground">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-10 h-10 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <div className="text-xs font-semibold tracking-wide text-foreground/80">Loading your habit space...</div>
        </div>
      </div>
    );
  }

  if (isPanicMode) return <PanicScreen onUnlock={() => setIsPanicMode(false)} />;
  if (isPinLocked) return <PinLockModal correctPin={user.pinCode || "1234"} onSuccess={() => setIsPinLocked(false)} />;

  const contextValue = {
    user,
    authUser,
    streak,
    refreshUser: fetchUser,
    refreshStreak: fetchStreak,
    openCheckIn: () => setShowCheckInModal(true),
    openSOS: () => setShowSOSModal(true),
    triggerPanic: () => setIsPanicMode(true),
    lockPin: () => setIsPinLocked(true),
    logout: handleLogout,
  };

  return (
    <ToastProvider>
      <AppContext.Provider value={contextValue}>
        <div className="min-h-screen flex flex-col bg-background text-foreground transition-colors duration-200">
          <Header
            user={{
              ...user,
              name: authUser?.name || user.nickname,
              email: authUser?.email || user.emailOrPhone,
              avatarKey: authUser?.avatarKey,
              pointsBalance: typeof authUser?.pointsBalance === "number" ? authUser.pointsBalance : user.points,
            }}
            streak={streak}
            activeTab={getActiveTab()}
            setActiveTab={handleNavigateTab}
            onTriggerPanic={() => setIsPanicMode(true)}
            onLockPin={() => setIsPinLocked(true)}
            onOpenCheckIn={() => setShowCheckInModal(true)}
            onOpenSOS={() => setShowSOSModal(true)}
            onLogout={handleLogout}
            isLoading={loading}
          />
          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-6 pb-24 md:pb-8">
            <Outlet />
          </main>
          <MobileBottomNav
            activeTab={getActiveTab()}
            onNavigate={handleNavigateTab}
            onOpenCheckIn={() => setShowCheckInModal(true)}
          />
          <footer className="border-t border-card-border/70 bg-card/40 py-6 text-center text-xs text-muted-foreground space-y-1 hidden md:block">
            <div className="font-semibold text-foreground/80">
              StreakMates • Confidential Student Focus &amp; Habit Companion
            </div>
            <div className="text-[11px] text-muted-foreground">
              MERN Stack (MongoDB • Express • React • Node.js) • No real-money gambling • 18+ Adults Only
            </div>
          </footer>
          {showCheckInModal && (
            <CheckInModal onClose={() => setShowCheckInModal(false)} onCheckIn={handleCheckInSubmit} />
          )}
          {showSOSModal && (
            <UrgeSupportModal
              onClose={() => setShowSOSModal(false)}
              friends={friendsList}
              onLogSOSWin={handleLogSOSWin}
              onSendPing={() => alert("Accountability cheer ping delivered to your campus buddy!")}
            />
          )}
        </div>
      </AppContext.Provider>
    </ToastProvider>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      <Route element={<AuthShell />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
      </Route>

      <Route element={<ProtectedAppLayout />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/challenges" element={<ChallengesPage />} />
        <Route path="/challenges/:id" element={<ChallengeDetailPage />} />
        <Route path="/friends" element={<FriendsPage />} />
        <Route path="/focus" element={<FocusPage />} />
        <Route path="/education" element={<EducationPage />} />
        <Route path="/store" element={<StorePage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Route>

      <Route element={<ProtectedAppLayout requireAdmin />}>
        <Route path="/admin" element={<AdminPage />} />
      </Route>

      <Route path="/home" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
