import React, { useState, useEffect } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Flag,
  Flame,
  MessageSquare,
  Search,
  Send,
  ShieldCheck,
  Trophy,
  UserCheck,
  UserPlus,
  UserX,
  Users,
} from "lucide-react";
import { CheerButton } from "@/components/celebration/CheerButton";
import { getStreakLevel } from "@/lib/streakLevels";

export const FriendsTab = ({
  friends,
  messages,
  user,
  userStreak = 0,
  onSendCheer,
  onSendMessage,
  onReportMessage,
  onAddFriend,
  onSearchStudents,
  onUpdateFriendship,
}) => {
  const [activeSubTab, setActiveSubTab] = useState("circle");
  const [newFriendNickname, setNewFriendNickname] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [addError, setAddError] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [inputText, setInputText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const incomingRequests = friends.filter(
    (f) => f.status === "PENDING" && !f.isRequester
  );
  const outgoingRequests = friends.filter(
    (f) => f.status === "PENDING" && f.isRequester
  );
  const activeFriends = friends.filter(
    (f) => f.status === "ACCEPTED" || (!f.status && f.id)
  );
  const filteredFriends = activeFriends.filter((f) =>
    f.nickname.toLowerCase().includes(searchQuery.toLowerCase().trim())
  );

  useEffect(() => {
    if (!showAddModal || !onSearchStudents) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const results = await onSearchStudents(newFriendNickname.trim());
        if (!cancelled) setSearchResults(results);
      } finally {
        if (!cancelled) setIsSearching(false);
      }
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [showAddModal, newFriendNickname, onSearchStudents]);

  const sendRequestToTarget = async (target) => {
    if (!target.trim() || isAdding) return;
    setAddError(null);
    setIsAdding(true);
    try {
      await onAddFriend(target.trim());
      setNewFriendNickname("");
      setShowAddModal(false);
    } catch (err) {
      setAddError(
        err instanceof Error
          ? err.message
          : "Failed to send friend request. Please try again."
      );
    } finally {
      setIsAdding(false);
    }
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    await sendRequestToTarget(newFriendNickname);
  };

  const handleSendChat = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onSendMessage(inputText.trim());
    setInputText("");
  };

  const getInitials = (name) =>
    (name || "?")
      .trim()
      .split(/\s+/)
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  const quickPrompts = [
    "Solid focus today.",
    "One hour at a time.",
    "Keep that streak going.",
    "Locked in for exams.",
  ];

  const leaderboardEntries = [
    {
      id: user.id,
      name: `${user.nickname} (You)`,
      rawName: user.nickname,
      streak: userStreak || 0,
      isSelf: true,
    },
    ...activeFriends.map((f) => ({
      id: f.id,
      name: f.nickname,
      rawName: f.nickname,
      streak: f.currentStreak || 0,
      isSelf: false,
    })),
  ]
    .sort((a, b) => b.streak - a.streak)
    .map((item, index) => ({
      ...item,
      rank: index + 1,
    }));

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 pb-16 pt-6 sm:px-6 lg:px-8 animate-fadeIn">
      {/* Header Banner */}
      <div className="rounded-2xl border border-border/80 bg-card p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="space-y-2">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Private peer accountability</span>
            </p>
            <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Friends &amp; Circle
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
              Friends only see your nickname and streak count. Sensitive notes,
              urge logs, and check-in reflections remain completely private.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full bg-foreground px-4 py-2 text-xs font-medium text-background transition-opacity hover:opacity-90 sm:self-auto"
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>Add friend</span>
          </button>
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-border/70 scrollbar-none">
        {[
          {
            id: "circle",
            label: `Circle (${activeFriends.length})`,
            icon: Users,
            badge: incomingRequests.length,
          },
          { id: "leaderboard", label: "Leaderboard", icon: Trophy },
          { id: "chat", label: "Channel", icon: MessageSquare },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSubTab(tab.id)}
              className={[
                "inline-flex items-center gap-1.5 whitespace-nowrap border-b-2 px-3.5 py-2.5 text-xs font-medium transition-colors -mb-px",
                isActive
                  ? "border-foreground text-foreground"
                  : "border-transparent text-muted-foreground hover:border-border hover:text-foreground",
              ].join(" ")}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
              {tab.badge > 0 && (
                <span className="rounded-full bg-foreground px-1.5 py-0.5 text-[10px] font-semibold text-background tabular-nums">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Subtab: Circle */}
      {activeSubTab === "circle" && (
        <div className="space-y-6">
          {incomingRequests.length > 0 && (
            <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm space-y-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <UserPlus className="h-3.5 w-3.5" />
                <span>Pending requests ({incomingRequests.length})</span>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {incomingRequests.map((req) => (
                  <div
                    key={req.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background/70 p-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-muted text-xs font-semibold text-foreground">
                        {getInitials(req.nickname)}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-foreground">
                          {req.nickname}
                        </div>
                        <div className="mt-0.5 inline-flex items-center gap-1 text-xs text-muted-foreground">
                          <Flame className="h-3 w-3" />
                          <span className="tabular-nums">
                            {req.currentStreak}d clean streak
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          req.friendshipId &&
                          onUpdateFriendship?.(req.friendshipId, "ACCEPT")
                        }
                        className="inline-flex items-center gap-1 rounded-full bg-foreground px-3.5 py-1.5 text-xs font-medium text-background transition-opacity hover:opacity-90"
                      >
                        <UserCheck className="h-3.5 w-3.5" />
                        <span>Accept</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          req.friendshipId &&
                          onUpdateFriendship?.(req.friendshipId, "DECLINE")
                        }
                        className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                      >
                        <UserX className="h-3.5 w-3.5" />
                        <span>Decline</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {outgoingRequests.length > 0 && (
            <div className="flex items-center gap-2.5 rounded-xl border border-border bg-muted/30 px-4 py-3 text-xs text-muted-foreground">
              <Clock className="h-4 w-4 shrink-0" />
              <span>
                Pending sent request{outgoingRequests.length > 1 ? "s" : ""}:{" "}
                <strong className="font-medium text-foreground">
                  {outgoingRequests.map((r) => r.nickname).join(", ")}
                </strong>
              </span>
            </div>
          )}

          {activeFriends.length > 0 && (
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="relative max-w-sm flex-1">
                <Search className="absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter friends..."
                  className="w-full rounded-full border border-border bg-card py-2 pl-9 pr-4 text-xs text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none"
                />
              </div>
              <div className="text-xs text-muted-foreground">
                Showing {filteredFriends.length} of {activeFriends.length}
              </div>
            </div>
          )}

          {activeFriends.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-card/60 px-6 py-14 text-center space-y-4">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-border bg-background text-muted-foreground">
                <Users className="h-5 w-5" />
              </div>
              <div className="mx-auto max-w-sm space-y-1">
                <h3 className="font-display text-sm font-semibold text-foreground">
                  Build your circle
                </h3>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Invite trusted classmates or campus peers by handle or email
                  to stay consistent together.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-5 py-2.5 text-xs font-medium text-background transition-opacity hover:opacity-90"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>Add your first friend</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {filteredFriends.map((friend) => {
                const streakLevel = getStreakLevel(friend.currentStreak);
                return (
                  <div
                    key={friend.id}
                    className="flex flex-col justify-between space-y-4 rounded-2xl border border-border/80 bg-card p-5 shadow-sm transition-colors hover:border-foreground/20"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <div className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-muted text-xs font-semibold text-foreground">
                            {getInitials(friend.nickname)}
                          </div>
                          {friend.statusToday === "on_track" && (
                            <span
                              className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full border-2 border-card bg-emerald-500 text-white"
                              title="Checked in today"
                            >
                              <Check className="h-2.5 w-2.5" />
                            </span>
                          )}
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-foreground">
                            {friend.nickname}
                          </div>
                          <div className="mt-0.5 text-xs text-muted-foreground">
                            {streakLevel.name}
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="font-display text-xl font-semibold tabular-nums text-foreground">
                          {friend.currentStreak}d
                        </div>
                        <div className="text-[11px] text-muted-foreground">
                          streak
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between rounded-xl border border-border/70 bg-muted/30 px-3 py-2 text-xs">
                      <span className="text-muted-foreground">
                        {friend.lastActive}
                      </span>
                      {friend.statusToday === "on_track" ? (
                        <span className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>On track</span>
                        </span>
                      ) : (
                        <span className="text-muted-foreground">Pending</span>
                      )}
                    </div>

                    <div className="flex items-center justify-between border-t border-border/70 pt-3">
                      <span className="text-xs text-muted-foreground">
                        Encouragement
                      </span>
                      <CheerButton
                        friendId={friend.id}
                        friendName={friend.nickname}
                        onCheerSuccess={(fId, emoji) =>
                          onSendCheer(fId, emoji)
                        }
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Subtab: Leaderboard */}
      {activeSubTab === "leaderboard" && (
        <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-semibold text-foreground">
                Circle leaderboard
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Ranked by continuous clean streak days.
              </p>
            </div>
            <span className="rounded-full border border-border bg-muted/40 px-3 py-1 text-[11px] font-medium text-muted-foreground">
              Private cohort
            </span>
          </div>

          <div className="divide-y divide-border/70 overflow-hidden rounded-xl border border-border/80">
            {leaderboardEntries.map((entry) => {
              const level = getStreakLevel(entry.streak);
              return (
                <div
                  key={entry.id}
                  className={[
                    "flex items-center justify-between gap-4 px-4 py-3.5 transition-colors",
                    entry.isSelf ? "bg-muted/40" : "bg-background/60",
                  ].join(" ")}
                >
                  <div className="flex items-center gap-3.5">
                    <span className="w-6 text-center text-xs font-semibold tabular-nums text-muted-foreground">
                      #{entry.rank}
                    </span>
                    <div className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-muted text-xs font-semibold text-foreground">
                      {getInitials(entry.rawName)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                        <span>{entry.name}</span>
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        {level.name}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="font-display text-sm font-semibold tabular-nums text-foreground">
                        {entry.streak} days
                      </div>
                      <div className="text-[10px] text-muted-foreground">
                        clean
                      </div>
                    </div>
                    {!entry.isSelf && (
                      <CheerButton
                        friendId={entry.id}
                        friendName={entry.name}
                        onCheerSuccess={(fId, emoji) =>
                          onSendCheer(fId, emoji)
                        }
                        className="hidden sm:flex"
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Subtab: Channel */}
      {activeSubTab === "chat" && (
        <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3.5 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4" />
              <span>Moderated channel for positive encouragement</span>
            </span>
            <span>Report inappropriate messages anytime</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {quickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => setInputText(prompt)}
                className="rounded-full border border-border bg-background px-3 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                {prompt}
              </button>
            ))}
          </div>

          <div className="max-h-96 space-y-3 overflow-y-auto py-2 pr-1">
            {messages.length === 0 ? (
              <div className="py-10 text-center text-xs text-muted-foreground space-y-2">
                <MessageSquare className="mx-auto h-6 w-6 opacity-50" />
                <p>No messages yet. Share a quick check-in note.</p>
              </div>
            ) : (
              messages.map((m) => (
                <div
                  key={m.id}
                  className={[
                    "rounded-xl border p-3.5 text-xs space-y-1",
                    m.isSelf
                      ? "ml-6 border-foreground/20 bg-muted/50 sm:ml-14"
                      : "mr-6 border-border bg-background sm:mr-14",
                  ].join(" ")}
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-foreground">
                      {m.sender}
                      {m.isSelf && (
                        <span className="ml-1.5 font-normal text-muted-foreground">
                          (You)
                        </span>
                      )}
                    </span>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <span>{m.timestamp}</span>
                      {!m.isSelf && (
                        <button
                          type="button"
                          onClick={() => onReportMessage(m.id)}
                          className="rounded p-0.5 hover:text-foreground"
                          title="Report message"
                        >
                          <Flag className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="leading-relaxed text-foreground/90">{m.text}</p>
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleSendChat} className="flex gap-2 pt-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Write an encouraging message..."
              className="flex-1 rounded-full border border-border bg-background px-4 py-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none"
            />
            <button
              type="submit"
              disabled={!inputText.trim()}
              className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-5 py-2.5 text-xs font-medium text-background transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Send</span>
            </button>
          </form>
        </div>
      )}

      {/* Add Friend Modal */}
      {showAddModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-friend-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm animate-fadeIn"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setAddError(null);
              setShowAddModal(false);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              setAddError(null);
              setShowAddModal(false);
            }
          }}
        >
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-2xl space-y-4">
            <div>
              <h3
                id="add-friend-modal-title"
                className="font-display text-base font-semibold text-foreground"
              >
                Add a friend
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Search by name, nickname, or email to send a discreet request.
              </p>
            </div>

            {addError && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs font-medium text-rose-700 dark:text-rose-300"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{addError}</span>
              </div>
            )}

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <input
                id="friend-nickname-input"
                type="text"
                value={newFriendNickname}
                onChange={(e) => {
                  setNewFriendNickname(e.target.value);
                  if (addError) setAddError(null);
                }}
                placeholder="name@university.edu or nickname"
                className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none"
                autoFocus
              />

              {onSearchStudents && (
                <div className="max-h-48 space-y-2 overflow-y-auto pr-1">
                  {isSearching ? (
                    <div className="py-2 text-center text-xs text-muted-foreground">
                      Searching...
                    </div>
                  ) : searchResults.length === 0 ? (
                    <div className="py-2 text-center text-xs text-muted-foreground">
                      {newFriendNickname.trim()
                        ? "No matching students found."
                        : "Start typing to search."}
                    </div>
                  ) : (
                    searchResults.map((student) => (
                      <div
                        key={student.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background/70 p-2.5"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-xs font-semibold text-foreground">
                            {student.nickname || student.name}
                          </div>
                          <div className="truncate text-[11px] text-muted-foreground">
                            {student.email} · {student.currentStreak}d streak
                          </div>
                        </div>
                        {student.friendshipStatus === "ACCEPTED" ? (
                          <span className="shrink-0 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-medium text-emerald-700 dark:text-emerald-400">
                            Connected
                          </span>
                        ) : student.friendshipStatus === "PENDING" ? (
                          <span className="shrink-0 rounded-full border border-border bg-muted px-2.5 py-1 text-[10px] font-medium text-muted-foreground">
                            {student.isRequester ? "Sent" : "Pending"}
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={isAdding}
                            onClick={() => sendRequestToTarget(student.id)}
                            className="shrink-0 rounded-full bg-foreground px-3 py-1 text-[11px] font-medium text-background transition-opacity hover:opacity-90 disabled:opacity-50"
                          >
                            Add
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}

              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setAddError(null);
                    setShowAddModal(false);
                  }}
                  className="flex-1 rounded-full border border-border bg-background py-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isAdding || !newFriendNickname.trim()}
                  className="flex-1 rounded-full bg-foreground py-2.5 text-xs font-medium text-background transition-opacity hover:opacity-90 disabled:opacity-50"
                >
                  {isAdding ? "Sending..." : "Send request"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
