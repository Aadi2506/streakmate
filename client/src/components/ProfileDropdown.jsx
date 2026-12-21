import React, { useState, useRef, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { useNavigate, useLocation } from "react-router-dom";
import { User, Settings, LogOut, ChevronDown, Flame, Coins, Loader2 } from "lucide-react";
import { apiClient } from "@/lib/apiClient";
function isEmoji(str) {
    if (!str)
        return false;
    try {
        return new RegExp("\\p{Extended_Pictographic}", "u").test(str);
    }
    catch {
        return /[\uD800-\uDBFF][\uDC00-\uDFFF]/.test(str);
    }
}
function getInitials(name, fallback = "SM") {
    if (!name || !name.trim())
        return fallback;
    const clean = name.trim().replace(/^@/, "");
    const parts = clean.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
        return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return clean.slice(0, 2).toUpperCase();
}
function getAvatarKeyStyles() {
    return "bg-muted text-foreground border-border";
}
export const ProfileDropdown = ({ user, streak, isLoading = false, onLogout, }) => {
    const navigate = useNavigate();
    const pathname = useLocation().pathname;
    const [isOpen, setIsOpen] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const triggerRef = useRef(null);
    const menuRef = useRef(null);
    const menuItemsRef = useRef([]);
    // Close menu on route changes
    useEffect(() => {
        setIsOpen(false);
    }, [pathname]);
    // Close menu and optionally return focus to trigger button
    const closeMenu = useCallback((focusTrigger = false) => {
        setIsOpen(false);
        if (focusTrigger && triggerRef.current) {
            triggerRef.current.focus();
        }
    }, []);
    // Toggle dropdown
    const handleToggle = () => {
        setIsOpen((prev) => !prev);
    };
    // Close when clicking outside
    useEffect(() => {
        if (!isOpen)
            return;
        const handleOutsideClick = (e) => {
            const target = e.target;
            if (menuRef.current &&
                !menuRef.current.contains(target) &&
                triggerRef.current &&
                !triggerRef.current.contains(target)) {
                closeMenu(false);
            }
        };
        document.addEventListener("mousedown", handleOutsideClick);
        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
        };
    }, [isOpen, closeMenu]);
    // Focus the first item when menu opens
    useEffect(() => {
        if (isOpen) {
            const timer = setTimeout(() => {
                const firstItem = menuItemsRef.current.find((item) => item !== null);
                firstItem?.focus();
            }, 50);
            return () => clearTimeout(timer);
        }
    }, [isOpen]);
    // Handle keyboard events on the trigger button
    const handleTriggerKeyDown = (e) => {
        if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setIsOpen(true);
        }
        else if (e.key === "ArrowUp") {
            e.preventDefault();
            setIsOpen(true);
            setTimeout(() => {
                const items = menuItemsRef.current.filter((item) => item !== null);
                items[items.length - 1]?.focus();
            }, 50);
        }
    };
    // Handle keyboard navigation inside the menu
    const handleMenuKeyDown = (e) => {
        const items = menuItemsRef.current.filter((item) => item !== null);
        if (items.length === 0)
            return;
        const currentIndex = items.indexOf(document.activeElement);
        if (e.key === "ArrowDown") {
            e.preventDefault();
            const nextIndex = currentIndex === -1 ? 0 : (currentIndex + 1) % items.length;
            items[nextIndex]?.focus();
        }
        else if (e.key === "ArrowUp") {
            e.preventDefault();
            const prevIndex = currentIndex === -1 ? items.length - 1 : (currentIndex - 1 + items.length) % items.length;
            items[prevIndex]?.focus();
        }
        else if (e.key === "Home") {
            e.preventDefault();
            items[0]?.focus();
        }
        else if (e.key === "End") {
            e.preventDefault();
            items[items.length - 1]?.focus();
        }
        else if (e.key === "Escape") {
            e.preventDefault();
            closeMenu(true);
        }
        else if (e.key === "Tab") {
            closeMenu(false);
        }
    };
    // Logout handler
    const handleLogout = async () => {
        if (isLoggingOut)
            return;
        setIsLoggingOut(true);
        try {
            if (onLogout) {
                await onLogout();
            }
            else {
                await apiClient.post("/api/auth/logout");
                navigate("/login");
            }
        }
        catch {
            navigate("/login");
        }
        finally {
            setIsLoggingOut(false);
            closeMenu(false);
        }
    };
    // Loading skeleton placeholder
    if (isLoading) {
        return (<div className="flex items-center space-x-2 p-1.5 rounded-xl bg-card/60 border border-card-border animate-pulse" aria-label="Loading profile" role="status">
        <div className="w-8 h-8 rounded-full bg-muted"/>
        <div className="w-3.5 h-3.5 bg-muted rounded"/>
      </div>);
    }
    // Derive display values safely
    const displayName = user?.name || user?.nickname || "Account";
    const displayEmail = user?.email || (user?.emailOrPhone?.includes("@") ? user.emailOrPhone : "");
    const currentStreak = streak?.currentStreak ?? 0;
    const points = typeof user?.pointsBalance === "number" ? user.pointsBalance : (user?.points ?? 0);
    // Avatar representation
    const renderAvatarContent = () => {
        if (!user) {
            return <User className="w-4 h-4 text-muted-foreground" aria-hidden="true"/>;
        }
        if (user.avatar && isEmoji(user.avatar)) {
            return <span className="text-sm leading-none">{user.avatar}</span>;
        }
        return <span className="text-xs font-bold tracking-wider">{getInitials(displayName)}</span>;
    };
    const avatarStyles = user
        ? getAvatarKeyStyles(user.avatarKey)
        : "bg-card text-muted-foreground border-card-border";
    return (<div className="relative inline-block text-left">
      {/* Trigger Button */}
      <button ref={triggerRef} type="button" id="profile-menu-button" aria-haspopup="menu" aria-expanded={isOpen} aria-label="Open profile menu" onClick={handleToggle} onKeyDown={handleTriggerKeyDown} className="flex items-center space-x-1.5 sm:space-x-2 p-1 sm:px-2.5 sm:py-1 rounded-2xl bg-card/70 hover:bg-card border border-card-border text-foreground transition-all duration-200 select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-primary shadow-sm">
        {/* Circular Avatar */}
        <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center border overflow-hidden shadow-inner ${avatarStyles}`}>
          {renderAvatarContent()}
        </div>

        {/* Optional username on larger screens */}
        {user?.nickname && (<span className="hidden md:inline-block text-xs font-semibold text-foreground/90 truncate max-w-[80px]">
            {user.nickname}
          </span>)}

        {/* Small rotating chevron */}
        <ChevronDown className={`w-3.5 h-3.5 text-muted-foreground transition-transform duration-200 ${isOpen ? "rotate-180 text-foreground" : ""}`} aria-hidden="true"/>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (<div ref={menuRef} id="profile-menu" role="menu" aria-orientation="vertical" aria-labelledby="profile-menu-button" tabIndex={-1} onKeyDown={handleMenuKeyDown} className="absolute right-0 mt-2.5 w-68 max-w-[calc(100vw-1.5rem)] rounded-2xl glass-panel bg-card/95 backdrop-blur-xl border border-card-border shadow-2xl p-2.5 z-50 text-card-foreground focus:outline-none animate-fadeIn">
          {/* User Name & Truncated Email */}
          <div className="px-3 py-2.5 border-b border-card-border/80">
            <div className="flex items-center space-x-2">
              <p className="text-sm font-semibold text-foreground truncate" title={displayName}>
                {displayName}
              </p>
            </div>
            {displayEmail ? (<p className="text-xs text-muted-foreground truncate max-w-[190px] mt-0.5" title={displayEmail}>
                {displayEmail}
              </p>) : null}

            {/* Stats Row */}
            <div className="mt-3 pt-2.5 border-t border-border/70 flex items-center justify-between text-xs">
              <div className="flex items-center space-x-1.5 text-muted-foreground font-medium" title={`Current streak: ${currentStreak} days`}>
                <Flame className="w-3.5 h-3.5" aria-hidden="true"/>
                <span>{currentStreak}d streak</span>
              </div>
              <div className="flex items-center space-x-1.5 text-muted-foreground font-medium" title={`Virtual points balance: ${points}`}>
                <Coins className="w-3.5 h-3.5" aria-hidden="true"/>
                <span>{points} pts</span>
              </div>
            </div>
          </div>

          {/* Menu Items Group */}
          <div className="py-1.5 space-y-0.5">
            {/* View profile */}
            <Link to="/profile" role="menuitem" tabIndex={-1} ref={(el) => {
                menuItemsRef.current[0] = el;
            }} onClick={() => closeMenu(false)} className="flex items-center space-x-2.5 w-full px-3 py-2 rounded-xl text-xs font-medium text-foreground/80 hover:text-foreground hover:bg-muted/70 focus:bg-muted/70 focus:text-foreground focus:outline-none transition-colors">
              <User className="w-4 h-4 text-muted-foreground" aria-hidden="true"/>
              <span>View profile</span>
            </Link>

            {/* Settings */}
            <Link to="/profile#settings" role="menuitem" tabIndex={-1} ref={(el) => {
                menuItemsRef.current[1] = el;
            }} onClick={() => closeMenu(false)} className="flex items-center space-x-2.5 w-full px-3 py-2 rounded-xl text-xs font-medium text-foreground/80 hover:text-foreground hover:bg-muted/70 focus:bg-muted/70 focus:text-foreground focus:outline-none transition-colors">
              <Settings className="w-4 h-4 text-muted-foreground" aria-hidden="true"/>
              <span>Settings</span>
            </Link>
          </div>

          {/* Divider */}
          <div className="my-1 border-t border-card-border/80" role="separator"/>

          {/* Log out */}
          <div className="py-1">
            <button type="button" role="menuitem" tabIndex={-1} ref={(el) => {
                menuItemsRef.current[2] = el;
            }} disabled={isLoggingOut} onClick={handleLogout} className="flex items-center space-x-2.5 w-full px-3 py-2 rounded-xl text-xs font-medium text-rose-500 dark:text-rose-400 hover:text-rose-600 dark:hover:text-rose-300 hover:bg-rose-500/10 focus:bg-rose-500/10 focus:text-rose-500 focus:outline-none transition-colors disabled:opacity-50">
              {isLoggingOut ? (<Loader2 className="w-4 h-4 animate-spin text-rose-500" aria-hidden="true"/>) : (<LogOut className="w-4 h-4 text-rose-500" aria-hidden="true"/>)}
              <span>{isLoggingOut ? "Logging out..." : "Log out"}</span>
            </button>
          </div>
        </div>)}
    </div>);
};
