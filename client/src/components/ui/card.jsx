import React from "react";
export function Card({ className = "", variant = "default", hoverLift = false, children, ...props }) {
    const variants = {
        default: "bg-card text-card-foreground border border-card-border shadow-sm",
        glass: "glass-panel text-card-foreground shadow-lg",
        "glow-primary": "glass-panel text-card-foreground border-primary/30 glow-primary shadow-xl",
        "glow-energy": "glass-panel text-card-foreground border-energy/30 glow-energy shadow-xl",
        "glow-mint": "glass-panel text-card-foreground border-mint/30 glow-mint shadow-xl",
        supportive: "bg-supportive-bg border border-supportive-border text-supportive-text",
    };
    const liftStyle = hoverLift
        ? "transition-all duration-200 hover:-translate-y-1 hover:shadow-xl"
        : "";
    return (<div className={`rounded-2xl p-5 sm:p-6 ${variants[variant]} ${liftStyle} ${className}`} {...props}>
      {children}
    </div>);
}
export function CardHeader({ className = "", children, ...props }) {
    return (<div className={`flex flex-col space-y-1.5 mb-4 ${className}`} {...props}>
      {children}
    </div>);
}
export function CardTitle({ className = "", children, ...props }) {
    return (<h3 className={`font-display text-lg sm:text-xl font-bold tracking-tight text-foreground ${className}`} {...props}>
      {children}
    </h3>);
}
export function CardDescription({ className = "", children, ...props }) {
    return (<p className={`text-xs sm:text-sm text-muted-foreground leading-relaxed ${className}`} {...props}>
      {children}
    </p>);
}
export function CardContent({ className = "", children, ...props }) {
    return (<div className={`${className}`} {...props}>
      {children}
    </div>);
}
export function CardFooter({ className = "", children, ...props }) {
    return (<div className={`flex items-center pt-4 border-t border-card-border/60 ${className}`} {...props}>
      {children}
    </div>);
}
