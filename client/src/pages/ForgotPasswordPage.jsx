import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, ArrowLeft, ArrowRight, CheckCircle2, AlertCircle, KeyRound } from "lucide-react";
import { apiClient, ApiClientError } from "@/lib/apiClient";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export default function ForgotPasswordPage() {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [emailError, setEmailError] = useState(null);
    const [errorMessage, setErrorMessage] = useState(null);
    const [submitted, setSubmitted] = useState(false);
    const [devResetLink, setDevResetLink] = useState(null);
    const validate = () => {
        const trimmed = email.trim().toLowerCase();
        if (!trimmed) {
            setEmailError("Please enter your registered email address.");
            return false;
        }
        if (!EMAIL_REGEX.test(trimmed)) {
            setEmailError("Please enter a valid email address.");
            return false;
        }
        setEmailError(null);
        return true;
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMessage(null);
        if (!validate()) {
            return;
        }
        setLoading(true);
        const trimmedEmail = email.trim().toLowerCase();
        try {
            const response = await apiClient.post("/api/auth/forgot-password", {
                email: trimmedEmail,
            });
            setSubmitted(true);
            if (response?.resetLink) {
                setDevResetLink(response.resetLink);
            }
            else if (response?.token) {
                setDevResetLink(`/reset-password?token=${response.token}`);
            }
        }
        catch (err) {
            if (err instanceof ApiClientError) {
                if (err.status === 429) {
                    setErrorMessage("Too many requests. Please wait a few minutes before trying again.");
                }
                else {
                    setErrorMessage(err.message || "Unable to request password reset. Please try again.");
                }
            }
            else if (err instanceof Error) {
                setErrorMessage(err.message);
            }
            else {
                setErrorMessage("Failed to send reset link. Please check your connection and try again.");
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
          <KeyRound className="w-7 h-7 text-white"/>
        </div>
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold text-foreground tracking-tight">
            Reset Password
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Enter your email and we&apos;ll send you instructions to reset your password.
          </p>
        </div>
      </div>

      {errorMessage && (<div role="alert" aria-live="assertive" className="flex items-center space-x-2.5 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-medium">
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true"/>
          <span>{errorMessage}</span>
        </div>)}

      {submitted ? (<div className="space-y-6">
          <div role="status" aria-live="polite" className="p-4 rounded-2xl bg-mint/10 border border-mint/30 text-foreground text-sm space-y-2">
            <div className="flex items-center space-x-2 font-bold text-mint">
              <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true"/>
              <span>Password Reset Link Sent</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              If an account with that email exists, instructions have been sent. Please check your
              inbox and spam folder.
            </p>
          </div>

          {/* Dev Mode Reset Link Tester */}
          {devResetLink && (<div className="p-4 rounded-2xl bg-energy/10 border border-energy/30 text-foreground text-xs space-y-2">
              <div className="flex items-center space-x-1.5 font-semibold text-energy">
                <KeyRound className="w-4 h-4" aria-hidden="true"/>
                <span>Dev / Test Mode Reset Link:</span>
              </div>
              <p className="text-[11px] text-muted-foreground">
                Because email delivery might be simulated in local development, use this direct link
                to test resetting your password:
              </p>
              <div className="pt-1">
                <Link to={devResetLink} className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#FF7A18] to-[#FFB800] text-white font-bold hover:brightness-110 shadow-md shadow-energy/25 transition active:scale-[0.98]">
                  <span>Open Reset Password Page</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true"/>
                </Link>
              </div>
            </div>)}

          <div className="pt-2 text-center">
            <Link to="/login" className="inline-flex items-center space-x-2 text-xs font-semibold text-primary hover:text-primary/80 transition">
              <ArrowLeft className="w-4 h-4" aria-hidden="true"/>
              <span>Back to Sign In</span>
            </Link>
          </div>
        </div>) : (<form onSubmit={handleSubmit} className="space-y-4" noValidate aria-busy={loading}>
          <Input id="forgot-email" name="email" type="email" label="Email Address" autoComplete="email" required aria-required="true" aria-describedby={emailError ? "forgot-email-error" : undefined} disabled={loading} value={email} onChange={(e) => {
                setEmail(e.target.value);
                if (emailError)
                    setEmailError(null);
            }} placeholder="student@university.edu" leftIcon={<Mail className="w-4 h-4"/>} error={emailError ?? undefined}/>

          <div className="pt-2">
            <Button type="submit" variant="primary" size="lg" disabled={loading} isLoading={loading} className="w-full shadow-lg shadow-primary/25 cursor-pointer">
              <span>Send Reset Link</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true"/>
            </Button>
          </div>

          <div className="pt-2 text-center">
            <Link to="/login" className="inline-flex items-center space-x-1.5 text-xs text-muted-foreground hover:text-foreground transition font-medium">
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true"/>
              <span>Back to Sign In</span>
            </Link>
          </div>
        </form>)}
    </div>);
}
