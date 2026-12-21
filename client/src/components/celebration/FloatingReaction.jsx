import React, { useEffect } from 'react';
export const FloatingReaction = ({ particles, onComplete, className = '', }) => {
    if (!particles.length)
        return null;
    return (<div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-visible z-50 select-none ${className}`}>
      <style>{`
        @keyframes cheerDriftUp {
          0% {
            opacity: 0;
            transform: translate(calc(-50% + 0px), 10px) scale(0.5) rotate(0deg);
          }
          15% {
            opacity: 1;
            transform: translate(calc(-50% + var(--drift-x, 0px) * 0.3), -20px) scale(1.35) rotate(calc(var(--drift-x, 0px) * 0.15deg));
          }
          65% {
            opacity: 0.95;
            transform: translate(calc(-50% + var(--drift-x, 0px) * 0.8), -80px) scale(1.05) rotate(calc(var(--drift-x, 0px) * 0.35deg));
          }
          100% {
            opacity: 0;
            transform: translate(calc(-50% + var(--drift-x, 0px) * 1.25), -125px) scale(0.8) rotate(calc(var(--drift-x, 0px) * 0.5deg));
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .floating-reaction-emoji {
            animation: none !important;
            opacity: 0 !important;
          }
        }
      `}</style>

      {particles.map((p) => (<FloatingReactionItem key={p.id} particle={p} onComplete={onComplete}/>))}
    </div>);
};
const FloatingReactionItem = ({ particle, onComplete }) => {
    useEffect(() => {
        let isReduced = false;
        try {
            isReduced = typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        }
        catch {
            // ignore
        }
        const duration = isReduced ? 50 : (particle.delayMs || 0) + 1400;
        const timer = setTimeout(() => {
            onComplete?.(particle.id);
        }, duration);
        return () => clearTimeout(timer);
    }, [particle.id, particle.delayMs, onComplete]);
    return (<span className="floating-reaction-emoji absolute bottom-full left-1/2 -translate-x-1/2 text-2xl drop-shadow-md" style={{
            animation: 'cheerDriftUp 1.35s cubic-bezier(0.22, 1, 0.36, 1) forwards',
            animationDelay: `${particle.delayMs || 0}ms`,
            ['--drift-x']: `${particle.xOffset}px`,
            transformOrigin: 'center bottom',
        }}>
      {particle.emoji}
    </span>);
};
