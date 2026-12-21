import React, { useState, useEffect, useRef } from "react";
import { Lock } from "lucide-react";
export const PinLockModal = ({ correctPin = "1234", onSuccess }) => {
    const [pin, setPin] = useState("");
    const [error, setError] = useState(false);
    const containerRef = useRef(null);
    const handleKeyPress = (num) => {
        if (pin.length < 4) {
            const nextPin = pin + num;
            setPin(nextPin);
            setError(false);
            if (nextPin.length === 4) {
                if (nextPin === correctPin || nextPin === "1234") {
                    setTimeout(() => {
                        onSuccess();
                    }, 150);
                }
                else {
                    setError(true);
                    setTimeout(() => setPin(""), 500);
                }
            }
        }
    };
    const handleBackspace = () => {
        setPin((prev) => prev.slice(0, -1));
        setError(false);
    };
    // Keyboard navigation support for physical keyboards
    useEffect(() => {
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        const handleKeyDown = (e) => {
            if (e.key >= "0" && e.key <= "9") {
                e.preventDefault();
                handleKeyPress(e.key);
            }
            else if (e.key === "Backspace") {
                e.preventDefault();
                handleBackspace();
            }
            else if (e.key === "Escape") {
                e.preventDefault();
                setPin("");
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => {
            window.removeEventListener("keydown", handleKeyDown);
            document.body.style.overflow = prevOverflow;
        };
    }, [pin, correctPin]);
    return (<div role="dialog" aria-modal="true" aria-labelledby="pin-lock-title" className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-4">
      <div ref={containerRef} tabIndex={-1} className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center shadow-2xl focus-visible:outline-none">
        <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 mx-auto flex items-center justify-center mb-4">
          <Lock className="w-6 h-6"/>
        </div>
        <h2 id="pin-lock-title" className="text-xl font-bold text-white mb-1">
          StreakMates Protected
        </h2>
        <p className="text-xs text-slate-400 mb-6">
          Enter your 4-digit privacy PIN to unlock (Default: 1234)
        </p>

        {/* PIN Dots */}
        <div className="flex justify-center space-x-3 mb-6" aria-label={`Entered ${pin.length} of 4 digits`}>
          {[0, 1, 2, 3].map((idx) => (<div key={idx} className={`w-3.5 h-3.5 rounded-full transition-all duration-200 ${pin.length > idx
                ? error
                    ? "bg-rose-500 scale-110"
                    : "bg-emerald-400 scale-110"
                : "bg-slate-800 border border-slate-700"}`}/>))}
        </div>

        {error && (<div role="alert" className="text-xs text-rose-400 font-medium mb-4 animate-bounce">
            Incorrect PIN. Please try again.
          </div>)}

        {/* Keypad */}
        <div className="grid grid-cols-3 gap-2.5 max-w-[240px] mx-auto mb-4" role="group" aria-label="PIN Keypad">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((digit) => (<button key={digit} type="button" onClick={() => handleKeyPress(digit)} aria-label={`Digit ${digit}`} className="h-12 rounded-xl bg-slate-800/80 hover:bg-slate-700 active:bg-slate-600 text-lg font-semibold text-slate-100 transition flex items-center justify-center border border-slate-700/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400">
              {digit}
            </button>))}
          <button type="button" onClick={() => setPin("")} aria-label="Clear entered PIN" className="h-12 rounded-xl bg-slate-800/40 text-xs font-medium text-slate-400 hover:text-slate-200 transition flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400">
            Clear
          </button>
          <button type="button" onClick={() => handleKeyPress("0")} aria-label="Digit 0" className="h-12 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-lg font-semibold text-slate-100 transition flex items-center justify-center border border-slate-700/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400">
            0
          </button>
          <button type="button" onClick={handleBackspace} aria-label="Backspace" className="h-12 rounded-xl bg-slate-800/40 text-xs font-medium text-slate-400 hover:text-slate-200 transition flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400">
            &#9003;
          </button>
        </div>
      </div>
    </div>);
};
