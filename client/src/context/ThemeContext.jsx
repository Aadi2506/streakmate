import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
const ThemeContext = createContext(undefined);
export function ThemeProvider({ children }) {
    const [theme, setThemeState] = useState("dark");
    const [resolvedTheme, setResolvedTheme] = useState("dark");
    // Apply theme to html root
    const applyTheme = useCallback((resolved) => {
        const root = document.documentElement;
        root.classList.remove("dark", "light");
        root.classList.add(resolved);
        setResolvedTheme(resolved);
    }, []);
    const resolveTheme = useCallback((selected) => {
        if (selected === "system") {
            if (typeof window !== "undefined" &&
                window.matchMedia("(prefers-color-scheme: light)").matches) {
                return "light";
            }
            return "dark";
        }
        return selected;
    }, []);
    // Initialize theme from storage
    useEffect(() => {
        try {
            const stored = localStorage.getItem("streakmates_theme");
            const initial = stored === "light" || stored === "dark" || stored === "system" ? stored : "dark";
            setThemeState(initial);
            applyTheme(resolveTheme(initial));
        }
        catch {
            applyTheme("dark");
        }
    }, [applyTheme, resolveTheme]);
    // Listen to OS theme changes when in system mode
    useEffect(() => {
        if (theme !== "system" || typeof window === "undefined")
            return;
        const mediaQuery = window.matchMedia("(prefers-color-scheme: light)");
        const handleChange = () => {
            applyTheme(mediaQuery.matches ? "light" : "dark");
        };
        mediaQuery.addEventListener("change", handleChange);
        return () => mediaQuery.removeEventListener("change", handleChange);
    }, [theme, applyTheme]);
    const setTheme = (newTheme) => {
        setThemeState(newTheme);
        try {
            localStorage.setItem("streakmates_theme", newTheme);
            document.cookie = `streakmates_theme=${newTheme}; path=/; max-age=31536000; SameSite=Lax`;
        }
        catch {
            // ignore
        }
        applyTheme(resolveTheme(newTheme));
    };
    const toggleTheme = () => {
        setTheme(resolvedTheme === "dark" ? "light" : "dark");
    };
    return (<ThemeContext.Provider value={{ theme, resolvedTheme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>);
}
export function useTheme() {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error("useTheme must be used within a ThemeProvider");
    }
    return context;
}
