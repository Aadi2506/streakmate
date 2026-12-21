import React, { createContext, useContext, useState, useCallback } from "react";
import { CheckCircle2, Sparkles, Heart, Flame, Info, X } from "lucide-react";
const ToastContext = createContext(undefined);
export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);
    const removeToast = useCallback((id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);
    const showToast = useCallback(({ title, description, type = "info", icon }) => {
        const id = Math.random().toString(36).substring(2, 9);
        setToasts((prev) => [...prev, { id, title, description, type, icon }]);
        setTimeout(() => {
            removeToast(id);
        }, 4000);
    }, [removeToast]);
    return (<ToastContext.Provider value={{ toasts, showToast, removeToast }}>
      {children}
      {/* Toast viewport */}
      <div aria-live="polite" aria-atomic="true" className="fixed bottom-5 right-5 z-50 flex flex-col space-y-2 pointer-events-none max-w-sm w-full">
        {toasts.map((toast) => {
            const typeIcons = {
                success: <CheckCircle2 className="w-5 h-5 text-mint flex-shrink-0"/>,
                energy: <Flame className="w-5 h-5 text-energy flex-shrink-0"/>,
                cheer: <Sparkles className="w-5 h-5 text-pink-highlight flex-shrink-0"/>,
                supportive: <Heart className="w-5 h-5 text-primary flex-shrink-0"/>,
                info: <Info className="w-5 h-5 text-cyan-highlight flex-shrink-0"/>,
            };
            return (<div key={toast.id} className="pointer-events-auto flex items-start gap-3 p-4 rounded-2xl glass-panel shadow-2xl border border-card-border/80 text-foreground animate-fadeIn transition-all duration-200">
              {toast.icon || typeIcons[toast.type || "info"]}
              <div className="flex-1 space-y-0.5">
                <div className="text-xs sm:text-sm font-bold tracking-tight">{toast.title}</div>
                {toast.description && (<p className="text-[11px] sm:text-xs text-muted-foreground leading-relaxed">
                    {toast.description}
                  </p>)}
              </div>
              <button type="button" onClick={() => removeToast(toast.id)} className="text-muted-foreground hover:text-foreground p-1 rounded-lg" aria-label="Dismiss toast">
                <X className="w-3.5 h-3.5"/>
              </button>
            </div>);
        })}
      </div>
    </ToastContext.Provider>);
}
export function useToast() {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error("useToast must be used within a ToastProvider");
    }
    return context;
}
