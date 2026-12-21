import React, { useState, Suspense } from "react";
import { Link } from "react-router-dom";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Eye, EyeOff, Lock, Mail, ArrowRight, AlertCircle, CheckCircle2, Sparkles, } from "lucide-react";
import { apiClient, ApiClientError } from "@/lib/apiClient";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function LoginFormContent() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [fieldErrors, setFieldErrors] = useState({});
    const [serverError, setServerError] = useState(null);
    const isResetSuccess = searchParams.get("reset") === "success";
    const isRegisteredSuccess = searchParams.get("registered") === "true";
    const validate = () => {
        const errors = {};
        const trimmedEmail = email.trim();
        if (!trimmedEmail) {
            errors.email = "Please enter your email address.";
        }
        else if (!EMAIL_REGEX.test(trimmedEmail)) {
            errors.email = "Please enter a valid email address (e.g. name@university.edu).";
        }
        if (!password) {
            errors.password = "Please enter your password.";
        }
        else if (password.length < 8) {
            errors.password = "Password must be at least 8 characters long.";
        }
        setFieldErrors(errors);
        return Object.keys(errors).length === 0;
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        setServerError(null);
        if (!validate()) {
            return;
        }
        setLoading(true);
        const trimmedEmail = email.trim().toLowerCase();
        try {
            await apiClient.post("/api/auth/login", {
                email: trimmedEmail,
                password,
            });
            const nextParam = searchParams.get("next");
            let targetPath = "/dashboard";
            if (nextParam &&
                nextParam.startsWith("/") &&
                !nextParam.startsWith("//") &&
                !nextParam.includes("\\") &&
                !nextParam.includes("://")) {
                targetPath = nextParam;
            }
            navigate(targetPath);
        }
        catch (err) {
            if (err instanceof ApiClientError) {
                if (err.status === 401 || err.code === "INVALID_CREDENTIALS") {
                    setServerError("Invalid email or password. Please verify your credentials and try again.");
                }
                else if (err.status === 429 || err.code === "RATE_LIMIT_EXCEEDED") {
                    setServerError("Too many login attempts. Please wait a few minutes before trying again.");
                }
                else if (err.code === "ACCOUNT_INACTIVE") {
                    setServerError("Your account has been deactivated. Please contact campus support.");
                }
                else {
                    setServerError(err.message || "Unable to sign in. Please try again.");
                }
            }
            else if (err instanceof Error) {
                setServerError(err.message);
            }
            else {
                setServerError("An unexpected network error occurred. Please check your connection.");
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
          <Sparkles className="w-7 h-7 text-white"/>
        </div>
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold text-foreground tracking-tight">
            Welcome Back
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Sign in to your private StreakMates account.
          </p>
        </div>
      </div>

      {isResetSuccess && (<div role="status" aria-live="polite" className="flex items-center space-x-2.5 p-3.5 rounded-2xl bg-mint/10 border border-mint/30 text-mint-foreground dark:text-mint text-xs font-medium">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-mint" aria-hidden="true"/>
          <span>Password reset successfully! Please sign in with your new password.</span>
        </div>)}

      {isRegisteredSuccess && (<div role="status" aria-live="polite" className="flex items-center space-x-2.5 p-3.5 rounded-2xl bg-mint/10 border border-mint/30 text-mint-foreground dark:text-mint text-xs font-medium">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-mint" aria-hidden="true"/>
          <span>Account created! Please sign in to continue.</span>
        </div>)}

      {serverError && (<div role="alert" aria-live="assertive" className="flex items-center space-x-2.5 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-medium">
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true"/>
          <span>{serverError}</span>
        </div>)}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate aria-busy={loading}>
        {/* Email Field */}
        <Input id="login-email" name="email" type="email" label="Email Address" autoComplete="email" required aria-required="true" disabled={loading} value={email} onChange={(e) => {
            setEmail(e.target.value);
            if (fieldErrors.email) {
                setFieldErrors((prev) => ({ ...prev, email: undefined }));
            }
        }} placeholder="student@university.edu" leftIcon={<Mail className="w-4 h-4"/>} error={fieldErrors.email}/>

        {/* Password Field */}
        <div className="space-y-1.5 text-left">
          <div className="flex items-center justify-between">
            <label htmlFor="login-password" className="block text-xs font-semibold text-foreground/90">
              Password
            </label>
            <Link to="/forgot-password" className="text-xs text-primary hover:text-primary/80 font-medium transition focus:outline-none focus:underline">
              Forgot password?
            </Link>
          </div>
          <Input id="login-password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" required aria-required="true" disabled={loading} value={password} onChange={(e) => {
            setPassword(e.target.value);
            if (fieldErrors.password) {
                setFieldErrors((prev) => ({ ...prev, password: undefined }));
            }
        }} placeholder="••••••••" leftIcon={<Lock className="w-4 h-4"/>} rightIcon={<button type="button" onClick={() => setShowPassword(!showPassword)} className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/60 transition focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer" aria-label={showPassword ? "Hide password" : "Show password"}>
                {showPassword ? <EyeOff className="w-4 h-4"/> : <Eye className="w-4 h-4"/>}
              </button>} error={fieldErrors.password}/>
        </div>

        {/* Submit Button */}
        <div className="pt-2">
          <Button type="submit" variant="primary" size="lg" disabled={loading} isLoading={loading} className="w-full shadow-lg shadow-primary/25 cursor-pointer">
            <span>Sign In</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true"/>
          </Button>
        </div>
      </form>

      <div className="border-t border-card-border/80 pt-5 text-center text-xs text-muted-foreground">
        Don&apos;t have an account yet?{" "}
        <Link to="/register" className="text-primary hover:text-primary/80 font-bold transition focus:outline-none focus:underline">
          Create an account
        </Link>
      </div>
    </div>);
}
export default function LoginPage() {
    return (<Suspense fallback={<div className="glass-panel border border-card-border/80 rounded-3xl p-8 text-center text-muted-foreground text-sm">
          Loading login form...
        </div>}>
      <LoginFormContent />
    </Suspense>);
}
