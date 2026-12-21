import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { SettingsTab } from "@/components/SettingsTab";
import { OnboardingModal } from "@/components/OnboardingModal";
import { useAppSession } from "@/context/AppContext";
import { apiClient, ApiClientError } from "@/lib/apiClient";
import { StorageService } from "@/lib/storage";
import { LogOut } from "lucide-react";
export default function SettingsPage() {
    const navigate = useNavigate();
    const { user, refreshUser, logout } = useAppSession();
    const [showOnboarding, setShowOnboarding] = useState(false);
    const handleUpdateUser = async (updated) => {
        // If goal was updated, sync with PUT /api/users/goal
        if (updated.goal) {
            try {
                await apiClient.put("/api/users/goal", {
                    type: updated.goal.type === "reduce_target" ? "REDUCE" : "QUIT",
                    targetPerWeek: updated.goal.type === "reduce_target" ? (updated.goal.targetPerWeek ?? 1) : null,
                });
            }
            catch (err) {
                if (err instanceof ApiClientError) {
                    alert(`Server sync error: ${err.message}`);
                }
            }
        }
        const merged = { ...user, ...updated };
        StorageService.saveUser(merged);
        await refreshUser();
    };
    const handleExportData = async () => {
        try {
            const data = await apiClient.get("/api/users/export");
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `streakmates_data_export_${new Date().toISOString().split("T")[0]}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }
        catch {
            // Fallback local storage export
            const localData = StorageService.exportData();
            const blob = new Blob([JSON.stringify(localData, null, 2)], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `streakmates_export_${new Date().toISOString().split("T")[0]}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }
    };
    const handleDeleteAccount = async () => {
        try {
            await apiClient.delete("/api/users/me");
            StorageService.permanentlyDeleteAllData();
            alert("Your StreakMates account has been permanently deleted.");
            navigate("/login", { replace: true });
        }
        catch (err) {
            if (err instanceof ApiClientError) {
                alert(err.message);
            }
            else {
                StorageService.permanentlyDeleteAllData();
                navigate("/login", { replace: true });
            }
        }
    };
    const handleResetOnboarding = () => {
        setShowOnboarding(true);
    };
    const handleCompleteOnboarding = async (profileData) => {
        const updated = { ...user, ...profileData, hasCompletedOnboarding: true };
        StorageService.saveUser(updated);
        if (profileData.goal) {
            try {
                await apiClient.put("/api/users/goal", {
                    type: profileData.goal.type === "reduce_target" ? "REDUCE" : "QUIT",
                    targetPerWeek: profileData.goal.type === "reduce_target" ? profileData.goal.targetPerWeek : null,
                });
            }
            catch {
                // ignore
            }
        }
        setShowOnboarding(false);
        await refreshUser();
    };
    return (<div className="space-y-6">
      <SettingsTab user={user} onUpdateUser={handleUpdateUser} onResetOnboarding={handleResetOnboarding} onExportData={handleExportData} onDeleteAccount={handleDeleteAccount}/>

      {/* Account Session Actions */}
      <div className="max-w-4xl mx-auto p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
          Account Session
        </h2>
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold text-slate-200">Sign Out of Session</div>
            <div className="text-xs text-slate-500">
              Safely terminate active session on this device
            </div>
          </div>
          <button onClick={() => logout()} className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-semibold transition cursor-pointer">
            <LogOut className="w-3.5 h-3.5"/>
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {showOnboarding && <OnboardingModal onComplete={handleCompleteOnboarding}/>}
    </div>);
}
