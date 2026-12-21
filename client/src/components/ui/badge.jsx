import React from "react";
export function Badge({ className = "", variant = "primary", size = "md", dot = false, children, ...props }) {
    const variants = {
        primary: "bg-primary/15 text-primary border-primary/30",
        energy: "bg-energy/15 text-energy border-energy/30",
        mint: "bg-[#10D9A0]/15 text-[#10D9A0] border-[#10D9A0]/30",
        cyan: "bg-cyan-highlight/15 text-cyan-highlight border-cyan-highlight/30",
        pink: "bg-pink-highlight/15 text-pink-highlight border-pink-highlight/30",
        supportive: "bg-supportive-bg text-supportive-text border-supportive-border",
        rainbow: "animate-rainbow text-white border-white/20 font-extrabold shadow-sm",
        muted: "bg-muted text-muted-foreground border-border",
        outline: "bg-transparent text-foreground border-border",
    };
    const sizes = {
        sm: "text-[10px] px-2 py-0.5 rounded-md gap-1",
        md: "text-xs px-2.5 py-1 rounded-lg gap-1.5",
        lg: "text-sm px-3.5 py-1.5 rounded-xl gap-2 font-bold",
    };
    return (<span className={`inline-flex items-center justify-center font-semibold border tracking-tight leading-none ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {dot && <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse"/>}
      {children}
    </span>);
}
