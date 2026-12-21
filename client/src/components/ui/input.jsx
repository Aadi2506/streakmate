import React, { forwardRef } from "react";
export const Input = forwardRef(({ className = "", label, error, hint, leftIcon, rightIcon, id, disabled, ...props }, ref) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);
    return (<div className="w-full space-y-1.5 text-left">
        {label && (<label htmlFor={inputId} className="block text-xs font-semibold text-foreground/90">
            {label}
          </label>)}
        <div className="relative flex items-center">
          {leftIcon && (<div className="absolute left-3.5 flex items-center pointer-events-none text-muted-foreground">
              {leftIcon}
            </div>)}
          <input ref={ref} id={inputId} disabled={disabled} className={`w-full rounded-xl bg-card border text-xs sm:text-sm text-foreground transition-all duration-150 py-2.5 sm:py-3 placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary disabled:opacity-50 disabled:cursor-not-allowed ${leftIcon ? "pl-10" : "pl-3.5"} ${rightIcon ? "pr-10" : "pr-3.5"} ${error
            ? "border-rose-500/70 focus:ring-rose-500/50"
            : "border-card-border hover:border-border"} ${className}`} {...props}/>
          {rightIcon && (<div className="absolute right-3 flex items-center text-muted-foreground">
              {rightIcon}
            </div>)}
        </div>
        {error && (<p className="text-[11px] font-medium text-rose-500 flex items-center gap-1 mt-1" role="alert">
            {error}
          </p>)}
        {hint && !error && <p className="text-[11px] text-muted-foreground mt-1">{hint}</p>}
      </div>);
});
Input.displayName = "Input";
