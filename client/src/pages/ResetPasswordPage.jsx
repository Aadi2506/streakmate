import React, { useState, Suspense, useId } from "react";
import { Link } from "react-router-dom";
import { useNavigate, useSearchParams, useParams } from "react-router-dom";
import { Eye, EyeOff, Lock, ArrowRight, AlertCircle, Check, X, KeyRound } from "lucide-react";
import { apiClient, ApiClientError } from "@/lib/apiClient";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
function ResetPasswordFormContent() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const params = useParams();
    const token = searchParams.get("token") || params.token || "";
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [fieldErrors, setFieldErrors] = useState({});
    const [generalError, setGeneralError] = useState(null);
    const newPasswordErrorId = useId();
    const confirmPasswordErrorId = useId();
    // Password requirements real-time checks
    const hasMinLength = newPassword.length >= 8 && newPassword.length <= 72;
    const hasLetter = /[a-zA-Z]/.test(newPassword);
    const hasNumber = /[0-9]/.test(newPassword);
    const passwordsMatch = confirmPassword.length > 0 && newPassword === confirmPassword;
    const validate = () => {
        const errors = {};
        if (newPassword.length < 8 || newPassword.length > 72 || !/[a-zA-Z]/.test(newPassword) || !/[0-9]/.test(newPassword)) { errors.newPassword = "Password must be 8-72 chars with letters and numbers."; }
        if (!confirmPassword) {
            errors.confirmPassword = "Please confirm your new password.";
        }
        else if (newPassword !== confirmPassword) {
            errors.confirmPassword = "Passwords do not match.";
        }
        setFieldErrors(errors);
        return Object.keys(errors).length === 0;
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        setGeneralError(null);
        if (!token) {
            setGeneralError("Missing or invalid reset token. Please request a new password reset link.");
            return;
        }
        if (!validate()) {
            return;
        }
        setLoading(true);
        try {
            await apiClient.post("/api/auth/reset-password", {
                token,
                newPassword,
            });
            navigate("/login?reset=success");
        }
        catch (err) {
            if (err instanceof ApiClientError) {
                if (err.status === 400 || err.code === "INVALID_TOKEN" || err.code === "TOKEN_EXPIRED") {
                    setGeneralError("This password reset link is invalid or has expired. Please request a fresh one.");
                }
                else {
                    setGeneralError(err.message || "Failed to reset password. Please try again.");
                }
            }
            else if (err instanceof Error) {
                setGeneralError(err.message);
            }
            else {
                setGeneralError("Failed to reset password. Please check your internet connection.");
            }
        }
        finally {
            setLoading(false);
        }
    };
    if (!token) {
        return (<div className="glass-panel border border-card-border/80 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 text-center">
        <div className="w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-500 mx-auto flex items-center justify-center">
          <AlertCircle className="w-7 h-7" aria-hidden="true"/>
        </div>
        <div className="space-y-1">
          <h1 className="font-display text-xl font-bold text-foreground">
            Invalid or Missing Reset Link
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            This password reset link is missing a valid security token or has already expired.
          </p>
        </div>
        <div>
          <Link to="/forgot-password">
            <Button variant="primary" size="md">
              <span>Request New Reset Link</span>
              <ArrowRight className="w-4 h-4 ml-1.5"/>
            </Button>
          </Link>
        </div>
      </div>);
    }
    return (<div className="glass-panel rounded-3xl p-6 sm:p-8 shadow-2xl border border-card-border/80 relative overflow-hidden space-y-6">
      {/* Brand Header with Glow */}
      <div className="flex flex-col items-center text-center space-y-3">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#7C3AED] via-[#6366F1] to-[#FF7A18] flex items-center justify-center text-white shadow-xl shadow-primary/25 glow-primary transition-transform hover:scale-105">
          <KeyRound className="w-7 h-7 text-white"/>
        </div>
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold text-foreground tracking-tight">
            Create New Password
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Choose a strong, secure password for your StreakMates account.
          </p>
        </div>
      </div>

      {generalError && (<div role="alert" aria-live="assertive" className="flex items-center space-x-2.5 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-medium">
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true"/>
          <span>{generalError}</span>
        </div>)}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate aria-busy={loading}>
        {/* New Password */}
        <Input id="reset-new-password" name="newPassword" type={showPassword ? "text" : "password"} label="New Password" autoComplete="new-password" required aria-required="true" aria-describedby={fieldErrors.newPassword ? newPasswordErrorId : undefined} disabled={loading} value={newPassword} onChange={(e) => {
            setNewPassword(e.target.value);
            if (fieldErrors.newPassword)
                setFieldErrors((prev) => ({ ...prev, newPassword: undefined }));
        }} placeholder="••••••••" leftIcon={<Lock className="w-4 h-4"/>} rightIcon={<button type="button" onClick={() => setShowPassword(!showPassword)} className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/60 transition focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer" aria-label={showPassword ? "Hide password" : "Show password"}>
              {showPassword ? <EyeOff className="w-4 h-4"/> : <Eye className="w-4 h-4"/>}
            </button>} error={fieldErrors.newPassword}/>

        {/* Confirm Password */}
        <Input id="reset-confirm-password" name="confirmPassword" type={showConfirmPassword ? "text" : "password"} label="Confirm New Password" autoComplete="new-password" required aria-required="true" aria-describedby={fieldErrors.confirmPassword ? confirmPasswordErrorId : undefined} disabled={loading} value={confirmPassword} onChange={(e) => {
            setConfirmPassword(e.target.value);
            if (fieldErrors.confirmPassword)
                setFieldErrors((prev) => ({ ...prev, confirmPassword: undefined }));
        }} placeholder="••••••••" leftIcon={<Lock className="w-4 h-4"/>} rightIcon={<button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/60 transition focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer" aria-label={showConfirmPassword ? "Hide password" : "Show password"}>
              {showConfirmPassword ? <EyeOff className="w-4 h-4"/> : <Eye className="w-4 h-4"/>}
            </button>} error={fieldErrors.confirmPassword}/>

        {/* Real-time Checklist */}
        <div className="p-3.5 rounded-2xl bg-card/60 border border-card-border/80 space-y-2 text-xs">
          <div className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
            Password Requirements:
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className={`flex items-center space-x-2 text-[11px] font-medium transition ${hasMinLength ? "text-mint" : "text-muted-foreground"}`}>
              {hasMinLength ? (<Check className="w-3.5 h-3.5 shrink-0 text-mint"/>) : (<X className="w-3.5 h-3.5 shrink-0 opacity-50"/>)}
              <span>8 to 72 characters</span>
            </div>
            <div className={`flex items-center space-x-2 text-[11px] font-medium transition ${hasLetter ? "text-mint" : "text-muted-foreground"}`}>
              {hasLetter ? (<Check className="w-3.5 h-3.5 shrink-0 text-mint"/>) : (<X className="w-3.5 h-3.5 shrink-0 opacity-50"/>)}
              <span>At least one letter</span>
            </div>
            <div className={`flex items-center space-x-2 text-[11px] font-medium transition ${hasNumber ? "text-mint" : "text-muted-foreground"}`}>
              {hasNumber ? (<Check className="w-3.5 h-3.5 shrink-0 text-mint"/>) : (<X className="w-3.5 h-3.5 shrink-0 opacity-50"/>)}
              <span>At least one number</span>
            </div>
            <div className={`flex items-center space-x-2 text-[11px] font-medium transition ${passwordsMatch ? "text-mint" : "text-muted-foreground"}`}>
              {passwordsMatch ? (<Check className="w-3.5 h-3.5 shrink-0 text-mint"/>) : (<X className="w-3.5 h-3.5 shrink-0 opacity-50"/>)}
              <span>Passwords match</span>
            </div>
          </div>
        </div>

        <div className="pt-2">
          <Button type="submit" variant="primary" size="lg" disabled={loading} isLoading={loading} className="w-full shadow-lg shadow-primary/25 cursor-pointer">
            <span>Save & Sign In</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true"/>
          </Button>
        </div>
      </form>
    </div>);
}
export default function ResetPasswordPage() {
    return (<Suspense fallback={<div className="glass-panel border border-card-border/80 rounded-3xl p-8 text-center text-muted-foreground text-sm">
          Loading reset form...
        </div>}>
      <ResetPasswordFormContent />
    </Suspense>);
}
