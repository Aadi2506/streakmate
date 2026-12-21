import React, { useState, useEffect, useCallback } from "react";
import { FriendsTab } from "@/components/FriendsTab";
import { useAppSession } from "@/context/AppContext";
import { apiClient, ApiClientError } from "@/lib/apiClient";
import { StorageService } from "@/lib/storage";
import { CheckCircle2, AlertCircle, X } from "lucide-react";
export default function FriendsPage() {
    const { user, streak, refreshUser } = useAppSession();
    const [loading, setLoading] = useState(true);
    const [friends, setFriends] = useState([]);
    const [messages, setMessages] = useState([]);
    const [toast, setToast] = useState(null);
    const showToast = useCallback((message, type = "success") => {
        setToast({ id: `${Date.now()}`, type, message });
        setTimeout(() => {
            setToast((current) => (current?.message === message ? null : current));
        }, 4000);
    }, []);
    const loadFriends = useCallback(async () => {
        try {
            const data = await apiClient.get("/api/friends");
            if (Array.isArray(data)) {
                const mapped = data.map((f) => ({
                    id: f.id,
                    friendshipId: f.friendshipId,
                    status: f.status,
                    isRequester: f.isRequester,
                    nickname: f.nickname || f.name,
                    avatar: "🎓",
                    currentStreak: f.currentStreak || 0,
                    lastActive: f.lastActive
                        ? new Date(f.lastActive).toLocaleDateString()
                        : "Active recently",
                    statusToday: (f.statusToday?.toLowerCase() === "on_track"
                        ? "on_track"
                        : f.statusToday?.toLowerCase() === "slipped"
                            ? "slipped"
                            : "pending"),
                }));
                setFriends(mapped);
            }
        }
        catch (err) {
            showToast(err instanceof ApiClientError ? err.message : "Failed to load friends from server.", "error");
        }
        finally {
            setLoading(false);
        }
    }, [showToast]);
    useEffect(() => {
        loadFriends();
        setMessages(StorageService.getMessages());
    }, [loadFriends]);
    const handleSendCheer = async (_friendId, emoji) => {
        // CheerButton already calls POST /api/friends/cheer; just refresh DB state and notify
        await Promise.all([loadFriends(), refreshUser()]);
        showToast(`Cheer ${emoji} sent! (+2 virtual points)`, "success");
    };
    const handleSendMessage = (text) => {
        const currentMsgs = StorageService.getMessages();
        const newMsg = {
            id: `m-${Date.now()}`,
            sender: user.nickname,
            avatar: user.avatar,
            text,
            timestamp: "Just now",
            isSelf: true,
        };
        currentMsgs.push(newMsg);
        StorageService.saveMessages(currentMsgs);
        setMessages([...currentMsgs]);
        showToast("Encouraging message posted to cohort channel", "success");
    };
    const handleReportMessage = (msgId) => {
        const currentMsgs = StorageService.getMessages();
        const target = currentMsgs.find((m) => m.id === msgId);
        if (target) {
            target.reported = true;
            StorageService.saveMessages(currentMsgs);
            setMessages([...currentMsgs]);
            showToast("Message flagged for moderator review. Thank you for protecting campus safety.", "info");
        }
    };
    const handleSearchStudents = useCallback(async (query) => {
        try {
            const data = await apiClient.get(`/api/friends/search?q=${encodeURIComponent(query)}`);
            return Array.isArray(data) ? data : [];
        }
        catch {
            return [];
        }
    }, []);
    const handleAddFriend = async (targetEmailOrId) => {
        try {
            await apiClient.post("/api/friends/request", {
                targetEmailOrId,
            });
            await loadFriends();
            showToast(`Friend request sent to ${targetEmailOrId}!`, "success");
        }
        catch (err) {
            const message = err instanceof ApiClientError
                ? err.message
                : "Failed to send friend request. Please check the nickname or email and try again.";
            showToast(message, "error");
            throw err instanceof Error ? err : new Error(message);
        }
    };
    const handleUpdateFriendship = async (friendshipId, action) => {
        try {
            await apiClient.post("/api/friends/update", {
                friendshipId,
                action,
            });
            await loadFriends();
            showToast(action === "ACCEPT"
                ? "Friend request accepted! Added to your circle."
                : "Friend request declined.", "success");
        }
        catch (err) {
            if (err instanceof ApiClientError) {
                showToast(err.message, "error");
            }
            else {
                showToast("Could not update friend request.", "error");
            }
        }
    };
    if (loading) {
        return (<div className="py-24 flex flex-col items-center justify-center text-muted-foreground space-y-3">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin"/>
        <span className="text-xs font-display">Loading campus circles...</span>
      </div>);
    }
    return (<div className="relative">
      {/* Toast Notification Container */}
      {toast && (<div className="fixed bottom-5 right-5 z-50 animate-fadeIn">
          <div className={`flex items-center space-x-2.5 px-4 py-3 rounded-2xl border shadow-xl backdrop-blur-md text-xs font-medium ${toast.type === "success"
                ? "bg-mint-soft border-mint/40 text-mint-foreground font-semibold"
                : toast.type === "error"
                    ? "bg-supportive-bg border-supportive-border text-supportive-text"
                    : "bg-card border-card-border text-foreground"}`}>
            {toast.type === "success" ? (<CheckCircle2 className="w-4 h-4 text-mint shrink-0"/>) : (<AlertCircle className="w-4 h-4 text-energy shrink-0"/>)}
            <span>{toast.message}</span>
            <button onClick={() => setToast(null)} className="ml-2 hover:opacity-75 transition cursor-pointer">
              <X className="w-3.5 h-3.5"/>
            </button>
          </div>
        </div>)}

      <FriendsTab friends={friends} messages={messages} user={user} userStreak={streak?.currentStreak || 0} onSendCheer={handleSendCheer} onSendMessage={handleSendMessage} onReportMessage={handleReportMessage} onAddFriend={handleAddFriend} onSearchStudents={handleSearchStudents} onUpdateFriendship={handleUpdateFriendship}/>
    </div>);
}
