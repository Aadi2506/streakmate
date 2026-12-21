import React, { useState, useId } from "react";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Lock, Mail, User, ArrowRight, AlertCircle, Check, X, ShieldCheck, } from "lucide-react";
import { apiClient, ApiClientError } from "@/lib/apiClient";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
export default function RegisterPage() {
    const navigate = useNavigate();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [ageConfirmed, setAgeConfirmed] = useState(true);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [fieldErrors, setFieldErrors] = useState({});
    const [generalError, setGeneralError] = useState(null);
    // Accessible IDs for error announcements
    const nameErrorId = useId();
    const emailErrorId = useId();
    const passwordErrorId = useId();
    const confirmPasswordErrorId = useId();
    // Real-time password requirement evaluations
    const hasMinLength = password.length >= 8 && password.length <= 72;
    const hasLetter = /[a-zA-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;
    const validate = () => {
        const errors = {};
        const trimmedName = name.trim();
        const trimmedEmail = email.trim().toLowerCase();
        // Nickname validation (2-60 characters)
        if (!trimmedName) {
            errors.name = "Please choose a campus pseudonym or name.";
        }
        else if (trimmedName.length < 2) {
            errors.name = "Name must be at least 2 characters.";
        }
        else if (trimmedName.length > 60) {
            errors.name = "Name cannot exceed 60 characters.";
        }
        // Email validation
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) { errors.email = "Please enter a valid email address."; }
        // Password validation
        if (password.length < 8 || password.length > 72 || !/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) { errors.password = "Password must be 8-72 characters with at least one letter and one number."; }
        // Confirm password validation
        if (!confirmPassword) {
            errors.confirmPassword = "Please confirm your password.";
        }
        else if (password !== confirmPassword) {
            errors.confirmPassword = "Passwords do not match.";
        }
        // Age confirmation validation
        if (!ageConfirmed) {
            errors.ageConfirmed = "You must confirm that you are at least 18 years old to join.";
        }
        setFieldErrors(errors);
        return Object.keys(errors).length === 0;
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        setGeneralError(null);
        if (!validate()) {
            return;
        }
        setLoading(true);
        const payload = {
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password,
        };
        try {
            await apiClient.post("/api/auth/register", payload);
            // On success, redirect to dashboard
            navigate("/dashboard");
        }
        catch (err) {
            if (err instanceof ApiClientError) {
                if (err.details && Array.isArray(err.details)) {
                    const backendErrors = {};
                    for (const item of err.details) {
                        if (item.field && ["name", "email", "password"].includes(item.field)) {
                            backendErrors[item.field] = item.message;
                        }
                    }
                    if (Object.keys(backendErrors).length > 0) {
                        setFieldErrors(backendErrors);
                    }
                    else {
                        setGeneralError(err.message || "Registration failed. Please check your details.");
                    }
                }
                else if (err.status === 409 || err.code === "EMAIL_EXISTS") {
                    setFieldErrors((prev) => ({
                        ...prev,
                        email: "An account with this email address already exists. Please sign in instead.",
                    }));
                }
                else {
                    setGeneralError(err.message || "Registration failed. Please try again.");
                }
            }
            else if (err instanceof Error) {
                setGeneralError(err.message);
            }
            else {
                setGeneralError("Registration failed. Please check your internet connection.");
            }
        }
        finally {
            setLoading(false);
        }
    };
    return (<div className="glass-panel rounded-3xl p-6 sm:p-8 shadow-2xl border border-card-border/80 relative overflow-hidden space-y-6">
      {/* Brand Header with Glow */}
      <div className="flex flex-col items-center text-center space-y-3">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#7C3AED] via-[#6366F1] to-[#FF7A18] flex items-center justify-center text-white shadow-xl shadow-primary/25 glow-primary transition-transform hover:scale-105">
          <ShieldCheck className="w-7 h-7 text-white"/>
        </div>
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold text-foreground tracking-tight">
            Create Account
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Join your campus community pseudonomously and privately.
          </p>
        </div>
      </div>

      {generalError && (<div role="alert" aria-live="assertive" className="flex items-center space-x-2.5 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-medium">
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true"/>
          <span>{generalError}</span>
        </div>)}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate aria-busy={loading}>
        {/* Nickname / Pseudonym Field */}
        <Input id="register-name" name="name" type="text" label="Campus Pseudonym / Name (2–60 characters)" autoComplete="name" required aria-required="true" aria-describedby={fieldErrors.name ? nameErrorId : undefined} disabled={loading} value={name} onChange={(e) => {
            setName(e.target.value);
            if (fieldErrors.name)
                setFieldErrors((prev) => ({ ...prev, name: undefined }));
        }} placeholder="e.g. ZenithWolf or Aditya" leftIcon={<User className="w-4 h-4"/>} error={fieldErrors.name}/>

        {/* Email Field */}
        <Input id="register-email" name="email" type="email" label="Email Address" autoComplete="email" required aria-required="true" aria-describedby={fieldErrors.email ? emailErrorId : undefined} disabled={loading} value={email} onChange={(e) => {
            setEmail(e.target.value);
            if (fieldErrors.email)
                setFieldErrors((prev) => ({ ...prev, email: undefined }));
        }} placeholder="student@university.edu" leftIcon={<Mail className="w-4 h-4"/>} error={fieldErrors.email}/>

        {/* Password Field */}
        <Input id="register-password" name="password" type={showPassword ? "text" : "password"} label="Password" autoComplete="new-password" required aria-required="true" aria-describedby={fieldErrors.password ? passwordErrorId : undefined} disabled={loading} value={password} onChange={(e) => {
            setPassword(e.target.value);
            if (fieldErrors.password)
                setFieldErrors((prev) => ({ ...prev, password: undefined }));
        }} placeholder="••••••••" leftIcon={<Lock className="w-4 h-4"/>} rightIcon={<button type="button" onClick={() => setShowPassword(!showPassword)} className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/60 transition focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer" aria-label={showPassword ? "Hide password" : "Show password"}>
              {showPassword ? <EyeOff className="w-4 h-4"/> : <Eye className="w-4 h-4"/>}
            </button>} error={fieldErrors.password}/>

        {/* Confirm Password Field */}
        <Input id="register-confirm-password" name="confirmPassword" type={showConfirmPassword ? "text" : "password"} label="Confirm Password" autoComplete="new-password" required aria-required="true" aria-describedby={fieldErrors.confirmPassword ? confirmPasswordErrorId : undefined} disabled={loading} value={confirmPassword} onChange={(e) => {
            setConfirmPassword(e.target.value);
            if (fieldErrors.confirmPassword)
                setFieldErrors((prev) => ({ ...prev, confirmPassword: undefined }));
        }} placeholder="••••••••" leftIcon={<Lock className="w-4 h-4"/>} rightIcon={<button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/60 transition focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer" aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}>
              {showConfirmPassword ? <EyeOff className="w-4 h-4"/> : <Eye className="w-4 h-4"/>}
            </button>} error={fieldErrors.confirmPassword}/>

        {/* Real-time Password Requirements Checklist */}
        <div className="p-3.5 rounded-2xl bg-card/60 border border-card-border/80 space-y-2 text-xs" aria-label="Password requirements">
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
              <span>At least one letter (a-z)</span>
            </div>
            <div className={`flex items-center space-x-2 text-[11px] font-medium transition ${hasNumber ? "text-mint" : "text-muted-foreground"}`}>
              {hasNumber ? (<Check className="w-3.5 h-3.5 shrink-0 text-mint"/>) : (<X className="w-3.5 h-3.5 shrink-0 opacity-50"/>)}
              <span>At least one number (0-9)</span>
            </div>
            <div className={`flex items-center space-x-2 text-[11px] font-medium transition ${passwordsMatch ? "text-mint" : "text-muted-foreground"}`}>
              {passwordsMatch ? (<Check className="w-3.5 h-3.5 shrink-0 text-mint"/>) : (<X className="w-3.5 h-3.5 shrink-0 opacity-50"/>)}
              <span>Passwords match</span>
            </div>
          </div>
        </div>

        {/* Age and Confidentiality Confirmation Checkbox */}
        <div className="space-y-1 text-left">
          <label className="p-3.5 rounded-2xl bg-card/60 border border-card-border/80 text-xs text-muted-foreground flex items-start space-x-3 cursor-pointer hover:border-border transition">
            <input type="checkbox" checked={ageConfirmed} onChange={(e) => {
            setAgeConfirmed(e.target.checked);
            if (fieldErrors.ageConfirmed)
                setFieldErrors((prev) => ({ ...prev, ageConfirmed: undefined }));
        }} disabled={loading} className="mt-0.5 accent-primary w-4 h-4 rounded cursor-pointer"/>
            <span className="leading-relaxed">
              I confirm that I am{" "}
              <strong className="text-foreground font-semibold">18 years of age or older</strong>{" "}
              and agree to respectful community conduct. My personal reflection logs remain strictly
              confidential and encrypted.
            </span>
          </label>
          {fieldErrors.ageConfirmed && (<p role="alert" className="text-[11px] text-rose-500 font-medium pl-1">
              {fieldErrors.ageConfirmed}
            </p>)}
        </div>

        {/* Submit Button */}
        <div className="pt-2">
          <Button type="submit" variant="primary" size="lg" disabled={loading || !ageConfirmed} isLoading={loading} className="w-full shadow-lg shadow-primary/25 cursor-pointer">
            <span>Create Account</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true"/>
          </Button>
        </div>
      </form>

      <div className="border-t border-card-border/80 pt-5 text-center text-xs text-muted-foreground">
        Already registered?{" "}
        <Link to="/login" className="text-primary hover:text-primary/80 font-bold transition focus:outline-none focus:underline">
          Sign In
        </Link>
      </div>
    </div>);
}
