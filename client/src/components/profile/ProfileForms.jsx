import React, { useState, useEffect, useTransition } from "react";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { User, AtSign, Mail, Check, AlertCircle, Eye, EyeOff, Lock, KeyRound, ShieldCheck, Trash2, AlertTriangle, Loader2, CheckCircle2, Sparkles, Volume2, VolumeX, } from "lucide-react";
import { apiClient, ApiClientError } from "@/lib/apiClient";
import { AVATAR_PRESETS } from "./avatarPresets";
import { SoundService } from "@/lib/audio";
// Client-side Zod validation schemas
const profileFormSchema = z.object({
    name: z
        .string()
        .trim()
        .min(2, "Name must be at least 2 characters")
        .max(60, "Name cannot exceed 60 characters"),
    nickname: z
        .string()
        .trim()
        .regex(/^[a-zA-Z0-9_]{3,20}$/, "Nickname must be 3-20 characters and contain only letters, numbers, and underscores")
        .optional()
        .or(z.literal("")),
    avatarKey: z.string().min(1, "Please select an avatar"),
});
const passwordFormSchema = z
    .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .max(72, "Password cannot exceed 72 characters")
        .regex(/[a-zA-Z]/, "Password must contain at least one letter")
        .regex(/[0-9]/, "Password must contain at least one number"),
    confirmPassword: z.string().min(1, "Please confirm your new password"),
})
    .refine((data) => data.newPassword === data.confirmPassword, {
    message: "New passwords do not match",
    path: ["confirmPassword"],
});
export function ProfileForms({ initialUser, initialStats }) {
    const navigate = useNavigate();
    const [, startTransition] = useTransition();
    // Profile Form State
    const [name, setName] = useState(initialUser.name || "");
    const [nickname, setNickname] = useState(initialUser.nickname || "");
    const [avatarKey, setAvatarKey] = useState(initialUser.avatarKey || "default");
    const [profileSaving, setProfileSaving] = useState(false);
    const [profileStatus, setProfileStatus] = useState(null);
    // Change Password Form State
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [passwordSaving, setPasswordSaving] = useState(false);
    const [passwordStatus, setPasswordStatus] = useState(null);
    // Privacy Settings State
    const [anonymousMode, setAnonymousMode] = useState(initialUser.anonymousMode ?? false);
    const [privacySaving, setPrivacySaving] = useState(false);
    const [privacyStatus, setPrivacyStatus] = useState(null);
    // Sound Effects State
    const [soundEnabled, setSoundEnabled] = useState(false);
    useEffect(() => {
        setSoundEnabled(SoundService.isEnabled());
    }, []);
    const handleToggleSound = () => {
        const nextVal = !soundEnabled;
        setSoundEnabled(nextVal);
        SoundService.setEnabled(nextVal);
        if (nextVal) {
            SoundService.playCheerChime();
        }
    };
    // Danger Zone Modal State
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [deleteConfirmationText, setDeleteConfirmationText] = useState("");
    const [deletePassword, setDeletePassword] = useState("");
    const [showDeletePassword, setShowDeletePassword] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState(null);
    // Escape key handler for delete modal
    useEffect(() => {
        if (!deleteModalOpen)
            return;
        const handleKeyDown = (e) => {
            if (e.key === "Escape") {
                setDeleteModalOpen(false);
                setDeleteConfirmationText("");
                setDeletePassword("");
                setDeleteError(null);
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [deleteModalOpen]);
    // Password Checklist Computations
    const hasMinLength = newPassword.length >= 8;
    const hasLetter = /[a-zA-Z]/.test(newPassword);
    const hasNumber = /[0-9]/.test(newPassword);
    const passwordsMatch = newPassword.length > 0 && newPassword === confirmPassword;
    const passwordStrengthScore = [hasMinLength, hasLetter, hasNumber, passwordsMatch].filter(Boolean).length;
    // -------------------------------------------------------------
    // a) Handle Edit Profile Submit
    // -------------------------------------------------------------
    const handleProfileSubmit = async (e) => {
        e.preventDefault();
        setProfileStatus(null);
        // Client-side schema validation
        const validation = profileFormSchema.safeParse({
            name,
            nickname,
            avatarKey,
        });
        if (!validation.success) {
            const firstError = validation.error.issues[0]?.message || "Invalid form input";
            setProfileStatus({ type: "error", message: firstError });
            return;
        }
        setProfileSaving(true);
        try {
            const payload = {
                name: name.trim(),
                nickname: nickname.trim() ? nickname.trim().toLowerCase() : null,
                avatarKey,
            };
            await apiClient.patch("/api/users/me", payload);
            setProfileStatus({
                type: "success",
                message: "Profile updated successfully!",
            });
            startTransition(() => {
                window.location.reload();
            });
        }
        catch (err) {
            if (err instanceof ApiClientError) {
                if (err.status === 409 || err.code === "NICKNAME_TAKEN") {
                    setProfileStatus({
                        type: "error",
                        message: "This nickname is already taken by another user. Please choose a different one.",
                    });
                }
                else {
                    setProfileStatus({
                        type: "error",
                        message: err.message || "Failed to update profile.",
                    });
                }
            }
            else {
                setProfileStatus({
                    type: "error",
                    message: "An unexpected error occurred while saving profile.",
                });
            }
        }
        finally {
            setProfileSaving(false);
        }
    };
    // -------------------------------------------------------------
    // b) Handle Password Change Submit
    // -------------------------------------------------------------
    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        setPasswordStatus(null);
        const validation = passwordFormSchema.safeParse({
            currentPassword,
            newPassword,
            confirmPassword,
        });
        if (!validation.success) {
            const firstError = validation.error.issues[0]?.message || "Invalid password details";
            setPasswordStatus({ type: "error", message: firstError });
            return;
        }
        setPasswordSaving(true);
        try {
            await apiClient.post("/api/users/me/change-password", {
                currentPassword,
                newPassword,
                confirmPassword,
            });
            setPasswordStatus({
                type: "success",
                message: "Password changed successfully! Keep your new password in a safe place.",
            });
            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
        }
        catch (err) {
            if (err instanceof ApiClientError) {
                setPasswordStatus({
                    type: "error",
                    message: err.message || "Failed to change password. Please verify current password.",
                });
            }
            else {
                setPasswordStatus({
                    type: "error",
                    message: "An unexpected error occurred. Please try again.",
                });
            }
        }
        finally {
            setPasswordSaving(false);
        }
    };
    // -------------------------------------------------------------
    // c) Handle Privacy Toggle (Anonymous Mode)
    // -------------------------------------------------------------
    const handleToggleAnonymous = async () => {
        const nextVal = !anonymousMode;
        setAnonymousMode(nextVal);
        setPrivacySaving(true);
        setPrivacyStatus(null);
        try {
            await apiClient.patch("/api/users/me", {
                anonymousMode: nextVal,
            });
            setPrivacyStatus({
                type: "success",
                message: nextVal
                    ? "Anonymous mode enabled. Opponents and friends see only your nickname."
                    : "Anonymous mode disabled. Your real name is now visible to friends.",
            });
            startTransition(() => {
                window.location.reload();
            });
        }
        catch (err) {
            setAnonymousMode(!nextVal);
            if (err instanceof ApiClientError) {
                setPrivacyStatus({
                    type: "error",
                    message: err.message || "Failed to update privacy preference.",
                });
            }
            else {
                setPrivacyStatus({
                    type: "error",
                    message: "Network error updating privacy settings.",
                });
            }
        }
        finally {
            setPrivacySaving(false);
        }
    };
    // -------------------------------------------------------------
    // d) Handle Danger Zone Account Deletion
    // -------------------------------------------------------------
    const handleAccountDelete = async (e) => {
        e.preventDefault();
        if (deleteConfirmationText !== "DELETE" || !deletePassword) {
            setDeleteError("Please type DELETE and enter your password.");
            return;
        }
        setIsDeleting(true);
        setDeleteError(null);
        try {
            await apiClient.delete("/api/users/me", {
                body: {
                    password: deletePassword,
                    confirmation: "DELETE",
                },
            });
            window.location.href = "/login";
        }
        catch (err) {
            if (err instanceof ApiClientError) {
                setDeleteError(err.message || "Account deletion failed. Incorrect password.");
            }
            else {
                setDeleteError("An unexpected error occurred. Please try again.");
            }
            setIsDeleting(false);
        }
    };
    return (<div className="space-y-8">
      {/* ---------------------------------------------------------- */}
      {/* SECTION A: EDIT PROFILE FORM */}
      {/* ---------------------------------------------------------- */}
      <section className="glass-panel bg-card/80 border border-card-border rounded-3xl p-6 sm:p-8 shadow-xl shadow-black/10 backdrop-blur-xl transition-colors">
        <div className="flex items-center space-x-3.5 mb-6 pb-4 border-b border-card-border/80">
          <div className="w-11 h-11 rounded-2xl bg-mint/15 border border-mint/30 flex items-center justify-center text-mint shadow-inner">
            <User className="w-5 h-5 stroke-[2.2]"/>
          </div>
          <div>
            <h2 className="text-lg font-bold font-display text-foreground">Edit Profile</h2>
            <p className="text-xs text-muted-foreground">
              Customize your student identity and companion avatar
            </p>
          </div>
        </div>

        {/* Inline Status Banner */}
        {profileStatus && (<div role="status" aria-live="polite" className={`mb-6 p-4 rounded-2xl border flex items-start space-x-3 text-sm animate-fadeIn ${profileStatus.type === "success"
                ? "bg-mint/15 border-mint/40 text-mint"
                : "bg-rose-500/15 border-rose-500/40 text-rose-400"}`}>
            {profileStatus.type === "success" ? (<CheckCircle2 className="w-5 h-5 text-mint flex-shrink-0 mt-0.5"/>) : (<AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5"/>)}
            <div className="font-medium">{profileStatus.message}</div>
          </div>)}

        <form onSubmit={handleProfileSubmit} className="space-y-6">
          {/* Avatar Preset Picker */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2.5">
              Companion Avatar Preset
            </label>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5">
              {AVATAR_PRESETS.map((preset) => {
            const isSelected = avatarKey.toLowerCase() === preset.key.toLowerCase();
            return (<button key={preset.key} type="button" aria-pressed={isSelected} aria-label={`Companion avatar ${preset.label}`} onClick={() => setAvatarKey(preset.key)} className={`relative p-3 rounded-2xl border text-center transition-all flex flex-col items-center justify-center group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint ${isSelected
                    ? "border-mint bg-mint/15 shadow-md shadow-mint/20 scale-[1.04]"
                    : "border-card-border bg-card/60 hover:border-card-border/80 hover:bg-muted/50"}`}>
                    <span className="text-2xl sm:text-3xl filter transition-transform group-hover:scale-110">
                      {preset.emoji}
                    </span>
                    <span className="text-[10px] mt-1.5 font-semibold text-foreground/90">
                      {preset.label}
                    </span>
                    {isSelected && (<span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-mint text-slate-950 flex items-center justify-center shadow">
                        <Check className="w-2.5 h-2.5 stroke-[3]"/>
                      </span>)}
                  </button>);
        })}
            </div>
            <p className="text-[11px] text-muted-foreground mt-2">
              Neutral avatar displayed to study partners and leaderboard peers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Full Name Input */}
            <div>
              <label htmlFor="profile-name" className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2"/>
                <input id="profile-name" type="text" value={name} onChange={(e) => setName(e.target.value)} minLength={2} maxLength={60} required placeholder="e.g. Aman Sharma" className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-card border border-card-border text-foreground placeholder-muted-foreground text-sm focus:outline-none focus:border-mint focus:ring-1 focus:ring-mint transition"/>
              </div>
              <p className="text-[11px] text-muted-foreground mt-1.5">
                2 to 60 characters. Kept private when Anonymous Mode is active.
              </p>
            </div>

            {/* Nickname Input */}
            <div>
              <label htmlFor="profile-nickname" className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                Nickname / Handle
              </label>
              <div className="relative">
                <AtSign className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2"/>
                <input id="profile-nickname" type="text" value={nickname} onChange={(e) => setNickname(e.target.value)} maxLength={20} placeholder="e.g. aman_eng9" className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-card border border-card-border text-foreground placeholder-muted-foreground text-sm focus:outline-none focus:border-mint focus:ring-1 focus:ring-mint transition"/>
              </div>
              <p className="text-[11px] text-muted-foreground mt-1.5">
                3 to 20 chars (letters, numbers, underscores). Stored in lowercase.
              </p>
            </div>
          </div>

          {/* Email Input (Read-only) */}
          <div>
            <label htmlFor="profile-email" className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
              Account Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2"/>
              <input id="profile-email" type="email" value={initialUser.email} disabled readOnly className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-muted/60 border border-card-border text-muted-foreground text-sm cursor-not-allowed select-none"/>
            </div>
            <p className="text-[11px] text-muted-foreground mt-1.5 italic">
              Changing email address is not currently available.
            </p>
          </div>

          {/* Save Button */}
          <div className="flex justify-end pt-2">
            <button type="submit" disabled={profileSaving} className="px-6 py-2.5 rounded-xl bg-mint text-slate-950 hover:bg-mint/90 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-bold flex items-center space-x-2 transition shadow-lg shadow-mint/20 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint focus-visible:ring-offset-2">
              {profileSaving ? (<>
                  <Loader2 className="w-4 h-4 animate-spin text-slate-950"/>
                  <span>Saving Changes...</span>
                </>) : (<>
                  <Sparkles className="w-4 h-4 text-slate-950"/>
                  <span>Save Profile</span>
                </>)}
            </button>
          </div>
        </form>
      </section>

      {/* ---------------------------------------------------------- */}
      {/* SECTION B: CHANGE PASSWORD FORM (id="settings") */}
      {/* ---------------------------------------------------------- */}
      <section id="settings" className="glass-panel bg-card/80 border border-card-border rounded-3xl p-6 sm:p-8 shadow-xl shadow-black/10 backdrop-blur-xl transition-colors scroll-mt-24">
        <div className="flex items-center space-x-3.5 mb-6 pb-4 border-b border-card-border/80">
          <div className="w-11 h-11 rounded-2xl bg-primary/15 border border-primary/30 flex items-center justify-center text-primary shadow-inner">
            <KeyRound className="w-5 h-5 stroke-[2.2]"/>
          </div>
          <div>
            <h2 className="text-lg font-bold font-display text-foreground">
              Security &amp; Password
            </h2>
            <p className="text-xs text-muted-foreground">
              Update your account master password for end-to-end device safety
            </p>
          </div>
        </div>

        {/* Inline Password Status Banner */}
        {passwordStatus && (<div role="status" aria-live="polite" className={`mb-6 p-4 rounded-2xl border flex items-start space-x-3 text-sm animate-fadeIn ${passwordStatus.type === "success"
                ? "bg-mint/15 border-mint/40 text-mint"
                : "bg-rose-500/15 border-rose-500/40 text-rose-400"}`}>
            {passwordStatus.type === "success" ? (<CheckCircle2 className="w-5 h-5 text-mint flex-shrink-0 mt-0.5"/>) : (<AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5"/>)}
            <div className="font-medium">{passwordStatus.message}</div>
          </div>)}

        <form onSubmit={handlePasswordSubmit} className="space-y-5">
          {/* Current Password */}
          <div>
            <label htmlFor="current-password" className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
              Current Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2"/>
              <input id="current-password" type={showCurrentPassword ? "text" : "password"} value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required placeholder="Enter your current password" className="w-full pl-10 pr-11 py-2.5 rounded-xl bg-card border border-card-border text-foreground placeholder-muted-foreground text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition"/>
              <button type="button" onClick={() => setShowCurrentPassword(!showCurrentPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" aria-label={showCurrentPassword ? "Hide current password" : "Show current password"}>
                {showCurrentPassword ? <EyeOff className="w-4 h-4"/> : <Eye className="w-4 h-4"/>}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* New Password */}
            <div>
              <label htmlFor="new-password" className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                New Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2"/>
                <input id="new-password" type={showNewPassword ? "text" : "password"} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} minLength={8} maxLength={72} required placeholder="Min 8 chars, 1 letter, 1 number" className="w-full pl-10 pr-11 py-2.5 rounded-xl bg-card border border-card-border text-foreground placeholder-muted-foreground text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition"/>
                <button type="button" onClick={() => setShowNewPassword(!showNewPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" aria-label={showNewPassword ? "Hide new password" : "Show new password"}>
                  {showNewPassword ? <EyeOff className="w-4 h-4"/> : <Eye className="w-4 h-4"/>}
                </button>
              </div>
            </div>

            {/* Confirm New Password */}
            <div>
              <label htmlFor="confirm-password" className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                Confirm New Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2"/>
                <input id="confirm-password" type={showConfirmPassword ? "text" : "password"} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required placeholder="Re-enter new password" className="w-full pl-10 pr-11 py-2.5 rounded-xl bg-card border border-card-border text-foreground placeholder-muted-foreground text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition"/>
                <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}>
                  {showConfirmPassword ? (<EyeOff className="w-4 h-4"/>) : (<Eye className="w-4 h-4"/>)}
                </button>
              </div>
            </div>
          </div>

          {/* Password Strength Indicator & Requirement Checklist */}
          {newPassword.length > 0 && (<div className="p-4 rounded-2xl bg-card/60 border border-card-border space-y-3">
              {/* Strength Meter Bar */}
              <div>
                <div className="flex justify-between items-center text-xs mb-1.5 font-medium">
                  <span className="text-muted-foreground">Password Strength:</span>
                  <span className={`font-bold ${passwordStrengthScore <= 1
                ? "text-rose-400"
                : passwordStrengthScore <= 3
                    ? "text-energy"
                    : "text-mint"}`}>
                    {passwordStrengthScore <= 1
                ? "Weak"
                : passwordStrengthScore <= 3
                    ? "Moderate"
                    : "Strong"}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden flex">
                  <div className={`h-full transition-all duration-300 ${passwordStrengthScore <= 1
                ? "w-1/4 bg-rose-500"
                : passwordStrengthScore <= 2
                    ? "w-2/4 bg-energy"
                    : passwordStrengthScore <= 3
                        ? "w-3/4 bg-primary"
                        : "w-full bg-mint"}`}/>
                </div>
              </div>

              {/* Requirement Checklist */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <div className={`flex items-center space-x-1.5 ${hasMinLength ? "text-mint font-semibold" : "text-muted-foreground"}`}>
                  <Check className={`w-3.5 h-3.5 ${hasMinLength ? "text-mint stroke-[3]" : "text-muted-foreground/60"}`}/>
                  <span>8+ characters</span>
                </div>
                <div className={`flex items-center space-x-1.5 ${hasLetter ? "text-mint font-semibold" : "text-muted-foreground"}`}>
                  <Check className={`w-3.5 h-3.5 ${hasLetter ? "text-mint stroke-[3]" : "text-muted-foreground/60"}`}/>
                  <span>At least 1 letter</span>
                </div>
                <div className={`flex items-center space-x-1.5 ${hasNumber ? "text-mint font-semibold" : "text-muted-foreground"}`}>
                  <Check className={`w-3.5 h-3.5 ${hasNumber ? "text-mint stroke-[3]" : "text-muted-foreground/60"}`}/>
                  <span>At least 1 number</span>
                </div>
                <div className={`flex items-center space-x-1.5 ${passwordsMatch ? "text-mint font-semibold" : "text-muted-foreground"}`}>
                  <Check className={`w-3.5 h-3.5 ${passwordsMatch ? "text-mint stroke-[3]" : "text-muted-foreground/60"}`}/>
                  <span>Passwords match</span>
                </div>
              </div>
            </div>)}

          {/* Submit Password Button */}
          <div className="flex justify-end pt-2">
            <button type="submit" disabled={passwordSaving ||
            !currentPassword ||
            !hasMinLength ||
            !hasLetter ||
            !hasNumber ||
            !passwordsMatch} className="px-6 py-2.5 rounded-xl bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed text-primary-foreground text-sm font-bold flex items-center space-x-2 transition shadow-lg shadow-primary/25 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
              {passwordSaving ? (<>
                  <Loader2 className="w-4 h-4 animate-spin text-primary-foreground"/>
                  <span>Updating Password...</span>
                </>) : (<>
                  <KeyRound className="w-4 h-4 text-primary-foreground"/>
                  <span>Update Password</span>
                </>)}
            </button>
          </div>
        </form>
      </section>

      {/* ---------------------------------------------------------- */}
      {/* SECTION C: PRIVACY CONTROLS & PREFERENCES */}
      {/* ---------------------------------------------------------- */}
      <section className="glass-panel bg-card/80 border border-card-border rounded-3xl p-6 sm:p-8 shadow-xl shadow-black/10 backdrop-blur-xl transition-colors space-y-5">
        <div className="flex items-center space-x-3.5 pb-4 border-b border-card-border/80">
          <div className="w-11 h-11 rounded-2xl bg-cyan-highlight/15 border border-cyan-highlight/30 flex items-center justify-center text-cyan-highlight shadow-inner">
            <ShieldCheck className="w-5 h-5 stroke-[2.2]"/>
          </div>
          <div>
            <h2 className="text-lg font-bold font-display text-foreground">
              Privacy &amp; Experience Controls
            </h2>
            <p className="text-xs text-muted-foreground">
              Customize anonymous visibility and audio feedback preferences
            </p>
          </div>
        </div>

        {privacyStatus && (<div role="status" aria-live="polite" className={`p-3.5 rounded-2xl border flex items-start space-x-3 text-xs animate-fadeIn ${privacyStatus.type === "success"
                ? "bg-mint/15 border-mint/40 text-mint"
                : "bg-rose-500/15 border-rose-500/40 text-rose-400"}`}>
            {privacyStatus.type === "success" ? (<CheckCircle2 className="w-4 h-4 text-mint flex-shrink-0 mt-0.5"/>) : (<AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5"/>)}
            <div className="font-medium">{privacyStatus.message}</div>
          </div>)}

        {/* Anonymous Mode Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-card border border-card-border">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="text-sm font-bold text-foreground">Anonymous Mode</span>
              {anonymousMode ? (<span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-mint/15 text-mint border border-mint/30">
                  Active
                </span>) : (<span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-muted text-muted-foreground border border-card-border">
                  Off
                </span>)}
            </div>
            <p className="text-xs text-muted-foreground max-w-xl leading-relaxed">
              When enabled, your friends and challenge opponents see only your nickname, never your
              real name.
            </p>
          </div>

          <div className="flex items-center space-x-3 self-end sm:self-center">
            {privacySaving && <Loader2 className="w-4 h-4 animate-spin text-mint"/>}
            <button type="button" role="switch" aria-checked={anonymousMode} disabled={privacySaving} onClick={handleToggleAnonymous} className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-mint focus-visible:ring-offset-2 ${anonymousMode ? "bg-mint" : "bg-muted"}`}>
              <span aria-hidden="true" className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${anonymousMode ? "translate-x-5" : "translate-x-0"}`}/>
            </button>
          </div>
        </div>

        {/* Sound Effects Toggle (Requirement 5) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-card border border-card-border">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              {soundEnabled ? (<Volume2 className="w-4 h-4 text-energy"/>) : (<VolumeX className="w-4 h-4 text-muted-foreground"/>)}
              <span className="text-sm font-bold text-foreground">Sound Effects</span>
              {soundEnabled ? (<span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-energy/15 text-energy border border-energy/30">
                  On
                </span>) : (<span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-muted text-muted-foreground border border-card-border">
                  Muted
                </span>)}
            </div>
            <p className="text-xs text-muted-foreground max-w-xl leading-relaxed">
              Enable subtle sound effects on check-in and cheers. Audio is synthesized locally with
              zero network downloads.
            </p>
          </div>

          <div className="flex items-center space-x-3 self-end sm:self-center">
            <button type="button" aria-label="Toggle sound effects" aria-pressed={soundEnabled} onClick={handleToggleSound} className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-energy focus:ring-offset-2 ${soundEnabled ? "bg-energy" : "bg-muted"}`}>
              <span aria-hidden="true" className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${soundEnabled ? "translate-x-5" : "translate-x-0"}`}/>
            </button>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- */}
      {/* SECTION D: DANGER ZONE */}
      {/* ---------------------------------------------------------- */}
      <section className="glass-panel bg-rose-500/5 dark:bg-rose-950/20 border border-rose-500/30 rounded-3xl p-6 sm:p-8 shadow-xl shadow-rose-950/10 backdrop-blur-xl transition-colors">
        <div className="flex items-center space-x-3.5 mb-4 pb-4 border-b border-rose-500/20">
          <div className="w-11 h-11 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-500 dark:text-rose-400 shadow-inner">
            <Trash2 className="w-5 h-5 stroke-[2.2]"/>
          </div>
          <div>
            <h2 className="text-lg font-bold font-display text-rose-600 dark:text-rose-200">
              Danger Zone
            </h2>
            <p className="text-xs text-rose-500/80 dark:text-rose-400/80">
              Irreversible actions for your StreakMates habit profile
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-card border border-rose-500/20">
          <div>
            <h3 className="text-sm font-bold text-foreground">Delete My Account</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Permanently wipe your account, habit streaks, points ledger, and friends data.
            </p>
          </div>
          <button type="button" onClick={() => setDeleteModalOpen(true)} className="px-4 py-2.5 rounded-xl border border-rose-500/40 hover:bg-rose-500 hover:text-white text-rose-500 text-xs font-bold flex items-center space-x-2 transition self-start sm:self-auto active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500">
            <AlertTriangle className="w-4 h-4"/>
            <span>Delete Account...</span>
          </button>
        </div>
      </section>

      {/* ---------------------------------------------------------- */}
      {/* CONFIRMATION MODAL / DIALOG */}
      {/* ---------------------------------------------------------- */}
      {deleteModalOpen && (<div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200" role="dialog" aria-modal="true" aria-labelledby="delete-dialog-title">
          <div className="w-full max-w-md rounded-3xl glass-panel bg-card border border-rose-500/40 p-6 sm:p-7 shadow-2xl shadow-rose-950/50 space-y-5">
            <div className="flex items-start space-x-3.5">
              <div className="w-11 h-11 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400 flex-shrink-0">
                <AlertTriangle className="w-5 h-5 stroke-[2.2]"/>
              </div>
              <div>
                <h3 id="delete-dialog-title" className="text-lg font-bold font-display text-foreground">
                  Permanently Delete Account
                </h3>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                  This action cannot be undone. All check-ins, stakes, and records will be
                  permanently erased under DPDP compliance.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/25 text-xs text-rose-400 font-medium">
              Warning: This permanently deletes your account and all personal habit data. This
              action cannot be undone.
            </div>

            {deleteError && (<div role="status" aria-live="polite" className="p-3 rounded-xl bg-rose-500/20 border border-rose-500/40 text-xs text-rose-200 flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0"/>
                <span>{deleteError}</span>
              </div>)}

            <form onSubmit={handleAccountDelete} className="space-y-4">
              <div>
                <label htmlFor="delete-confirmation-text" className="block text-xs font-bold text-foreground mb-1.5">
                  Type <span className="font-mono font-bold text-rose-400">DELETE</span> to confirm:
                </label>
                <input id="delete-confirmation-text" type="text" value={deleteConfirmationText} onChange={(e) => setDeleteConfirmationText(e.target.value)} placeholder="DELETE" required className="w-full px-3.5 py-2.5 rounded-xl bg-muted/60 border border-card-border text-foreground placeholder-muted-foreground text-sm focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 font-mono"/>
              </div>

              <div>
                <label htmlFor="delete-password-input" className="block text-xs font-bold text-foreground mb-1.5">
                  Account Password:
                </label>
                <div className="relative">
                  <input id="delete-password-input" type={showDeletePassword ? "text" : "password"} value={deletePassword} onChange={(e) => setDeletePassword(e.target.value)} placeholder="Enter your password" required className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-muted/60 border border-card-border text-foreground placeholder-muted-foreground text-sm focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500"/>
                  <button type="button" onClick={() => setShowDeletePassword(!showDeletePassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                    {showDeletePassword ? (<EyeOff className="w-4 h-4"/>) : (<Eye className="w-4 h-4"/>)}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-2">
                <button type="button" disabled={isDeleting} onClick={() => {
                setDeleteModalOpen(false);
                setDeleteConfirmationText("");
                setDeletePassword("");
                setDeleteError(null);
            }} className="px-4 py-2 rounded-xl bg-muted hover:bg-muted/80 text-foreground text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                  Cancel
                </button>
                <button type="submit" disabled={deleteConfirmationText !== "DELETE" || !deletePassword || isDeleting} className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold flex items-center space-x-2 transition shadow-lg shadow-rose-950/60 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2">
                  {isDeleting ? (<>
                      <Loader2 className="w-3.5 h-3.5 animate-spin"/>
                      <span>Deleting Account...</span>
                    </>) : (<>
                      <Trash2 className="w-3.5 h-3.5"/>
                      <span>Permanently Delete Account</span>
                    </>)}
                </button>
              </div>
            </form>
          </div>
        </div>)}
    </div>);
}
