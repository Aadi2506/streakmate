import React, { useState, useEffect, useCallback } from "react";
import { StoreTab } from "@/components/StoreTab";
import { useAppSession } from "@/context/AppContext";
import { apiClient, ApiClientError } from "@/lib/apiClient";
import { StorageService } from "@/lib/storage";
export default function StorePage() {
    const { user, refreshUser } = useAppSession();
    const [loading, setLoading] = useState(true);
    const [transactions, setTransactions] = useState([]);
    const [badges, setBadges] = useState([]);
    const loadPointsData = useCallback(async () => {
        try {
            const data = await apiClient.get("/api/points");
            if (data && Array.isArray(data.ledger)) {
                const mapped = data.ledger.map((item) => ({
                    id: item.id,
                    amount: item.amount,
                    reason: item.reason,
                    timestamp: item.createdAt,
                    challengeId: item.challengeId || undefined,
                }));
                setTransactions(mapped);
            }
        }
        catch {
            setTransactions(StorageService.getTransactions());
        }
        finally {
            setLoading(false);
        }
    }, []);
    useEffect(() => {
        loadPointsData();
        setBadges(StorageService.getBadges());
    }, [loadPointsData]);
    const handleUpdateAvatar = async (avatar, cost) => {
        if (cost > 0) {
            if (user.points < cost) {
                alert(`Insufficient virtual points! You have ${user.points} pts, but avatar ${avatar} costs ${cost} pts. Earn more points through daily check-ins or duels!`);
                return;
            }
            try {
                await apiClient.post("/api/points/spend", {
                    amount: cost,
                    cost,
                    item: `Avatar ${avatar}`,
                    itemType: "AVATAR",
                    itemId: avatar,
                    description: `Unlocked avatar ${avatar}`,
                });
            }
            catch (err) {
                if (err instanceof ApiClientError) {
                    alert(err.message);
                    return;
                }
                else {
                    alert("Could not complete points transaction. Please try again.");
                    return;
                }
            }
        }
        const updatedUser = { ...user, avatar, points: Math.max(0, user.points - cost) };
        StorageService.saveUser(updatedUser);
        if (cost > 0) {
            const currentTxs = StorageService.getTransactions();
            currentTxs.unshift({
                id: `tx-avatar-${Date.now()}`,
                amount: -cost,
                reason: `Unlocked Avatar ${avatar}`,
                timestamp: new Date().toISOString(),
            });
            StorageService.saveTransactions(currentTxs);
            setTransactions([...currentTxs]);
        }
        await Promise.all([loadPointsData(), refreshUser()]);
        alert(`Avatar ${avatar} selected successfully!`);
    };
    const handleUpdateTheme = async (theme, cost) => {
        if (cost > 0) {
            if (user.points < cost) {
                alert(`Insufficient virtual points! You have ${user.points} pts, but theme "${theme}" costs ${cost} pts.`);
                return;
            }
            try {
                await apiClient.post("/api/points/spend", {
                    amount: cost,
                    cost,
                    item: `Theme ${theme}`,
                    itemType: "THEME",
                    itemId: theme,
                    description: `Unlocked theme ${theme}`,
                });
            }
            catch (err) {
                if (err instanceof ApiClientError) {
                    alert(err.message);
                    return;
                }
                else {
                    alert("Could not complete points transaction. Please try again.");
                    return;
                }
            }
        }
        const updatedUser = { ...user, theme, points: Math.max(0, user.points - cost) };
        StorageService.saveUser(updatedUser);
        if (cost > 0) {
            const currentTxs = StorageService.getTransactions();
            currentTxs.unshift({
                id: `tx-theme-${Date.now()}`,
                amount: -cost,
                reason: `Applied Theme: ${theme}`,
                timestamp: new Date().toISOString(),
            });
            StorageService.saveTransactions(currentTxs);
            setTransactions([...currentTxs]);
        }
        await Promise.all([loadPointsData(), refreshUser()]);
        alert(`Theme "${theme}" applied!`);
    };
    if (loading) {
        return (<div className="py-24 flex flex-col items-center justify-center text-muted-foreground space-y-3">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin"/>
        <span className="text-xs font-medium">Loading campus points balance &amp; store...</span>
      </div>);
    }
    return (<StoreTab user={user} badges={badges} transactions={transactions} onUpdateAvatar={handleUpdateAvatar} onUpdateTheme={handleUpdateTheme}/>);
}
