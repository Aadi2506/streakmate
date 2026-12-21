import React, { useState } from "react";
import { Sparkles, UserCheck, Target, HeartHandshake, ArrowRight, Check, AlertCircle, } from "lucide-react";
import { triggerCelebration } from "@/lib/confetti";
const AVATARS = ["🐺", "🦁", "🦅", "⚡", "🌿", "🐉", "🦊", "🥋", "🚀", "🎯"];
export const OnboardingModal = ({ onComplete }) => {
    const [step, setStep] = useState(1);
    const [identifier, setIdentifier] = useState("aman.tech@college.edu");
    const [otpCode, setOtpCode] = useState("7829");
    const [otpSent, setOtpSent] = useState(false);
    const [ageConfirmed, setAgeConfirmed] = useState(true);
    const [nickname, setNickname] = useState("Aman_Eng9");
    const [avatar, setAvatar] = useState("🐺");
    const [goalType, setGoalType] = useState("quit_fully");
    const [targetPerWeek, setTargetPerWeek] = useState(0);
    const [hoursSaved, setHoursSaved] = useState(1.5);
    const [whyNote, setWhyNote] = useState("Reclaim morning energy, fix my sleep schedule, and prepare for placement interviews with full focus.");
    const [stepError, setStepError] = useState(null);
    const handleNextStep = () => {
        setStepError(null);
        if (step === 1) {
            if (!identifier.trim()) {
                setStepError("Please enter a valid email or mobile number.");
                return;
            }
            if (!ageConfirmed) {
                setStepError("You must confirm you are 18 years or older to participate.");
                return;
            }
            if (!otpSent) {
                setOtpSent(true);
                return;
            }
            if (otpCode.trim().length !== 4) {
                setStepError("Please enter a valid 4-digit verification code.");
                return;
            }
            setStep(2);
        }
        else if (step === 2) {
            const trimmed = nickname.trim();
            if (!trimmed) {
                setStepError("Please pick an anonymous nickname.");
                return;
            }
            if (trimmed.length < 2) {
                setStepError("Nickname must be at least 2 characters long.");
                return;
            }
            if (trimmed.length > 60) {
                setStepError("Nickname cannot exceed 60 characters.");
                return;
            }
            setStep(3);
        }
        else if (step === 3) {
            if (!["quit_fully", "reduce_target", "reduce_gradually"].includes(goalType)) {
                setStepError("Please select a valid habit target.");
                return;
            }
            if (goalType !== "quit_fully" && (targetPerWeek < 0 || targetPerWeek > 7)) {
                setStepError("Weekly target must be between 0 and 7 times per week.");
                return;
            }
            if (hoursSaved <= 0 || isNaN(hoursSaved)) {
                setStepError("Estimated time saved must be greater than 0.");
                return;
            }
            setStep(4);
        }
        else if (step === 4) {
            if (!whyNote.trim()) {
                setStepError("Please write a brief personal anchor note explaining your reason for change.");
                return;
            }
            if (whyNote.trim().length < 5) {
                setStepError("Anchor note must be at least 5 characters long.");
                return;
            }
            triggerCelebration();
            onComplete({
                nickname: nickname.trim(),
                avatar,
                emailOrPhone: identifier.trim(),
                ageConfirmed: true,
                points: 100, // +100 welcome bonus per PRD 6.3
                hasCompletedOnboarding: true,
                goal: {
                    type: goalType,
                    targetPerWeek: goalType === "quit_fully" ? 0 : targetPerWeek,
                    hoursPerDaySaved: hoursSaved,
                    whyNote: whyNote.trim(),
                    startDate: new Date().toISOString().split("T")[0],
                },
            });
        }
    };
    return (<div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"/>

        {/* Steps indicator */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              Step {step} of 4
            </span>
            <span className="text-xs text-slate-400">
              {step === 1 && "Age & Verification"}
              {step === 2 && "Anonymous Persona"}
              {step === 3 && "Personal Goal"}
              {step === 4 && "Commitment & Welcome"}
            </span>
          </div>
          <div className="flex space-x-1" aria-hidden="true">
            {[1, 2, 3, 4].map((i) => (<div key={i} className={`w-6 h-1.5 rounded-full transition-all ${step >= i ? "bg-emerald-500" : "bg-slate-800"}`}/>))}
          </div>
        </div>

        {/* Step error banner */}
        {stepError && (<div role="alert" className="mb-4 flex items-center space-x-2.5 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-medium animate-fadeIn">
            <AlertCircle className="w-4 h-4 shrink-0"/>
            <span>{stepError}</span>
          </div>)}

        {/* STEP 1: Age confirmation & OTP */}
        {step === 1 && (<div className="space-y-5">
            <div>
              <h2 className="text-xl font-bold text-white flex items-center space-x-2">
                <span>Welcome to StreakMates</span>
                <Sparkles className="w-5 h-5 text-emerald-400"/>
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                A private, shame-free space to build healthy habits, break compulsive loops, and
                stay accountable to trusted peers.
              </p>
            </div>

            <div className="space-y-3 bg-slate-950/50 p-4 rounded-2xl border border-slate-800/80">
              <label className="block text-xs font-medium text-slate-300">
                Email or Mobile Number (Encrypted & Discreet)
              </label>
              <input type="text" value={identifier} onChange={(e) => {
                setIdentifier(e.target.value);
                if (stepError)
                    setStepError(null);
            }} placeholder="college.email@domain.edu" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"/>

              {otpSent && (<div className="space-y-1.5 animate-fadeIn">
                  <label className="block text-xs font-medium text-slate-300 flex justify-between">
                    <span>Enter 4-Digit OTP Code</span>
                    <span className="text-emerald-400 text-[11px]">Demo OTP: {otpCode}</span>
                  </label>
                  <input type="text" value={otpCode} onChange={(e) => {
                    setOtpCode(e.target.value);
                    if (stepError)
                        setStepError(null);
                }} maxLength={4} className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-center font-mono tracking-widest text-emerald-400 focus:outline-none focus:border-emerald-500"/>
                </div>)}
            </div>

            {/* Age 18+ Mandatory PRD Section 4 & 9 */}
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3.5 flex items-start space-x-3">
              <input type="checkbox" id="ageCheck" checked={ageConfirmed} onChange={(e) => {
                setAgeConfirmed(e.target.checked);
                if (stepError)
                    setStepError(null);
            }} className="mt-0.5 w-4 h-4 rounded text-emerald-500 bg-slate-800 border-slate-600 focus:ring-0 cursor-pointer"/>
              <label htmlFor="ageCheck" className="text-xs text-amber-200/90 leading-relaxed cursor-pointer">
                <strong>Age Confirmation (18+):</strong> I confirm that I am aged 18 or above. I
                understand this is a self-help accountability companion and not a substitute for
                clinical psychological or medical treatment.
              </label>
            </div>
          </div>)}

        {/* STEP 2: Anonymous Nickname & Avatar (PRD F2) */}
        {step === 2 && (<div className="space-y-5">
            <div>
              <h2 className="text-xl font-bold text-white flex items-center space-x-2">
                <span>Choose Anonymous Identity</span>
                <UserCheck className="w-5 h-5 text-indigo-400"/>
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Your real name and phone are strictly private. Friends and challenge partners only
                see your chosen nickname and avatar.
              </p>
            </div>

            <div className="space-y-3">
              <label className="block text-xs font-medium text-slate-300">Pick Your Avatar</label>
              <div className="grid grid-cols-5 gap-2">
                {AVATARS.map((av) => (<button key={av} type="button" onClick={() => setAvatar(av)} className={`h-12 text-2xl rounded-xl border flex items-center justify-center transition-transform ${avatar === av
                    ? "border-emerald-500 bg-emerald-500/20 scale-105 shadow-md shadow-emerald-500/20"
                    : "border-slate-800 bg-slate-950/40 hover:bg-slate-800"}`}>
                    {av}
                  </button>))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">
                Anonymous Nickname <span className="text-slate-500">(2-60 characters)</span>
              </label>
              <input type="text" value={nickname} onChange={(e) => {
                setNickname(e.target.value);
                if (stepError)
                    setStepError(null);
            }} placeholder="e.g. Spartan_21 or Zenith_Wolf" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"/>
              <span className="text-[11px] text-slate-500">
                Neutral, non-identifying handle used for 1-on-1 challenges and leaderboards.
              </span>
            </div>
          </div>)}

        {/* STEP 3: Goal Setting (PRD F3) */}
        {step === 3 && (<div className="space-y-5">
            <div>
              <h2 className="text-xl font-bold text-white flex items-center space-x-2">
                <span>Set Your Personal Target</span>
                <Target className="w-5 h-5 text-amber-400"/>
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                StreakMates never shames. You define your pace according to what feels healthy for
                you.
              </p>
            </div>

            <div className="space-y-2.5">
              {[
                {
                    id: "quit_fully",
                    title: "Complete Freedom (Quit Fully)",
                    desc: "Zero compulsive engagement. Full reset of dopamine habits.",
                },
                {
                    id: "reduce_target",
                    title: "Controlled Limit (Reduce to Limit)",
                    desc: "Reduce to a conscious limit (e.g., maximum 1-2 times weekly).",
                },
                {
                    id: "reduce_gradually",
                    title: "Gradual Step-Down",
                    desc: "Focus on increasing clean days incrementally week after week.",
                },
            ].map((opt) => (<div key={opt.id} onClick={() => {
                    setGoalType(opt.id);
                    if (opt.id === "quit_fully")
                        setTargetPerWeek(0);
                    else if (targetPerWeek === 0)
                        setTargetPerWeek(2);
                    if (stepError)
                        setStepError(null);
                }} className={`p-3.5 rounded-2xl border cursor-pointer transition ${goalType === opt.id
                    ? "border-emerald-500 bg-emerald-500/10 shadow-sm"
                    : "border-slate-800 bg-slate-950/40 hover:bg-slate-800/40"}`}>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-white">{opt.title}</span>
                    {goalType === opt.id && <Check className="w-4 h-4 text-emerald-400"/>}
                  </div>
                  <p className="text-xs text-slate-400 mt-1">{opt.desc}</p>
                </div>))}
            </div>

            {goalType !== "quit_fully" && (<div className="p-3.5 rounded-2xl bg-slate-950/50 border border-slate-800 space-y-2 animate-fadeIn">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-300 font-medium">Target allowance per week:</span>
                  <span className="text-emerald-400 font-bold">{targetPerWeek} times / week</span>
                </div>
                <input type="range" min="1" max="5" step="1" value={targetPerWeek} onChange={(e) => setTargetPerWeek(parseInt(e.target.value))} className="w-full accent-emerald-500 cursor-pointer"/>
              </div>)}

            <div className="bg-slate-950/50 p-3.5 rounded-2xl border border-slate-800 space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-300 font-medium">
                  Estimated daily time previously lost:
                </span>
                <span className="text-emerald-400 font-bold">{hoursSaved} hours / day</span>
              </div>
              <input type="range" min="0.5" max="4.0" step="0.5" value={hoursSaved} onChange={(e) => setHoursSaved(parseFloat(e.target.value))} className="w-full accent-emerald-500 cursor-pointer"/>
              <span className="text-[11px] text-slate-500 block">
                This helps calculate your &quot;Hours Saved &amp; Converted into Study Time&quot;
                counter.
              </span>
            </div>
          </div>)}

        {/* STEP 4: Why am I doing this note & Welcome Bonus */}
        {step === 4 && (<div className="space-y-5">
            <div>
              <h2 className="text-xl font-bold text-white flex items-center space-x-2">
                <span>Your Reason for Change</span>
                <HeartHandshake className="w-5 h-5 text-emerald-400"/>
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                In moments of urge, this reminder will ground you.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">
                &quot;Why am I doing this?&quot; (Private anchor note)
              </label>
              <textarea rows={3} value={whyNote} onChange={(e) => {
                setWhyNote(e.target.value);
                if (stepError)
                    setStepError(null);
            }} placeholder="e.g. Regain morning clarity, study for GRE, boost workout energy..." className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-emerald-500"/>
            </div>

            {/* Welcome Bonus card */}
            <div className="bg-gradient-to-r from-emerald-950/50 via-slate-900 to-indigo-950/50 border border-emerald-500/40 rounded-2xl p-4 flex items-center space-x-4">
              <div className="w-12 h-12 rounded-xl bg-amber-500/20 text-amber-300 text-2xl flex items-center justify-center font-bold">
                🪙
              </div>
              <div>
                <div className="text-sm font-bold text-white">
                  Welcome Gift: +100 Virtual Points!
                </div>
                <p className="text-xs text-slate-300">
                  Ready to stake in 1-on-1 challenges with friends, or unlock exclusive anonymous
                  cosmetics in the shop.
                </p>
              </div>
            </div>
          </div>)}

        {/* Action Button */}
        <div className="mt-6 flex justify-between items-center pt-4 border-t border-slate-800">
          {step > 1 ? (<button type="button" onClick={() => {
                setStepError(null);
                setStep((step - 1));
            }} className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white transition cursor-pointer">
              Back
            </button>) : (<div />)}

          <button type="button" onClick={handleNextStep} className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-semibold text-xs flex items-center space-x-2 shadow-lg shadow-emerald-950 transition transform active:scale-95 cursor-pointer">
            <span>
              {step === 4
            ? "Claim 100 Points & Launch"
            : step === 1 && !otpSent
                ? "Send OTP Code"
                : "Continue"}
            </span>
            <ArrowRight className="w-3.5 h-3.5"/>
          </button>
        </div>
      </div>
    </div>);
};
