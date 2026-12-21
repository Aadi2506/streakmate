import React from "react";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
export function ThemeToggle({ className = "" }) {
    const { resolvedTheme, toggleTheme } = useTheme();
    const isDark = resolvedTheme === "dark";
    return (<button type="button" onClick={toggleTheme} aria-label={`Switch to ${isDark ? "light" : "dark"} mode`} title={`Switch to ${isDark ? "light" : "dark"} mode`} className={`p-2 rounded-xl transition-all duration-200 border text-muted-foreground hover:text-foreground hover:bg-muted/70 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${isDark
            ? "bg-card/60 border-card-border hover:border-border"
            : "bg-white border-slate-200 shadow-sm hover:border-slate-300"} ${className}`}>
      {isDark ? (<Sun className="w-4 h-4 text-energy transition-transform duration-300 hover:rotate-45"/>) : (<Moon className="w-4 h-4 text-primary transition-transform duration-300 hover:-rotate-12"/>)}
    </button>);
}
