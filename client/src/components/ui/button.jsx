import React, { forwardRef } from "react";
export const Button = forwardRef(({ className = "", variant = "primary", size = "md", isLoading = false, disabled, children, ...props }, ref) => {
    const baseStyles = "inline-flex items-center justify-center font-bold tracking-tight transition-all duration-200 select-none active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none disabled:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background cursor-pointer";
    const variants = {
        primary: "bg-gradient-to-r from-[#7C3AED] to-[#4F46E5] text-white hover:brightness-110 shadow-lg shadow-primary/25 border border-white/15",
        energy: "bg-gradient-to-r from-[#FF7A18] to-[#FFB800] text-white hover:brightness-110 shadow-lg shadow-energy/25 border border-white/15",
        mint: "bg-[#10D9A0] text-slate-950 hover:brightness-105 shadow-lg shadow-[#10D9A0]/20 font-extrabold",
        secondary: "bg-card text-foreground hover:bg-muted border border-card-border shadow-sm",
        outline: "bg-transparent border border-border text-foreground hover:bg-muted/60",
        ghost: "bg-transparent text-muted-foreground hover:text-foreground hover:bg-muted/60",
        supportive: "bg-supportive-bg border border-supportive-border text-supportive-text hover:brightness-95",
    };
    const sizes = {
        sm: "text-xs px-3 py-1.5 rounded-xl gap-1.5",
        md: "text-xs sm:text-sm px-4 py-2.5 rounded-xl gap-2",
        lg: "text-sm sm:text-base px-6 py-3.5 rounded-2xl gap-2.5",
        icon: "p-2 sm:p-2.5 rounded-xl",
    };
    return (<button ref={ref} disabled={disabled || isLoading} className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
        {isLoading && (<span className="w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin mr-1.5"/>)}
        {children}
      </button>);
});
Button.displayName = "Button";
