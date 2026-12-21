import React, { useState, useEffect } from "react";
import { BookOpen, FileText, Search, Code, Terminal } from "lucide-react";
export const PanicScreen = ({ onUnlock }) => {
    const [activeNote, setActiveNote] = useState("sys");
    const [clickCount, setClickCount] = useState(0);
    const handleDiscreetUnlock = () => {
        const next = clickCount + 1;
        setClickCount(next);
        if (next >= 2) {
            onUnlock();
        }
    };
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === "Escape") {
                e.preventDefault();
                onUnlock();
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [onUnlock]);
    return (<div className="fixed inset-0 z-50 bg-slate-900 text-slate-100 font-sans flex flex-col select-none overflow-hidden">
      {/* Fake Academic Navbar */}
      <header className="h-12 border-b border-slate-800 bg-slate-950 px-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <BookOpen className="w-5 h-5 text-indigo-400"/>
          <span className="font-semibold text-sm tracking-wide text-slate-200">
            CS304: Advanced Distributed Systems & Cloud Infrastructure
          </span>
          <span className="text-xs bg-slate-800 text-slate-400 px-2 py-0.5 rounded">
            Lecture Notes - Fall 2026
          </span>
        </div>
        <div className="flex items-center space-x-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2 text-slate-500"/>
            <input type="text" placeholder="Search syllabus & slides..." className="bg-slate-900 text-xs pl-8 pr-3 py-1 rounded border border-slate-800 text-slate-300 focus:outline-none w-48" readOnly/>
          </div>
          {/* Subtle discreet return trigger (Double click on "Notes Sync") */}
          <button type="button" onClick={handleDiscreetUnlock} title="Click twice (or press Escape) to return" aria-label="Notes Sync live status. Double click or press Escape to return to StreakMates" className="text-xs text-slate-500 hover:text-slate-300 px-2 py-1 rounded border border-slate-800/80 transition flex items-center space-x-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span>
            <span>Sync: Live {clickCount > 0 ? `(${clickCount}/2)` : ""}</span>
          </button>
        </div>
      </header>

      {/* Main Body */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <aside className="w-64 border-r border-slate-800 bg-slate-950/60 p-3 flex flex-col space-y-1 text-xs text-slate-400">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-2 py-1">
            Course Modules
          </div>
          <button type="button" onClick={() => setActiveNote("sys")} className={`w-full text-left px-2.5 py-2 rounded flex items-center space-x-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${activeNote === "sys" ? "bg-indigo-600/20 text-indigo-300 font-medium" : "hover:bg-slate-900"}`}>
            <Terminal className="w-4 h-4"/>
            <span>Unit 4: Raft Consensus & CAP</span>
          </button>
          <button type="button" onClick={() => setActiveNote("algo")} className={`w-full text-left px-2.5 py-2 rounded flex items-center space-x-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${activeNote === "algo" ? "bg-indigo-600/20 text-indigo-300 font-medium" : "hover:bg-slate-900"}`}>
            <Code className="w-4 h-4"/>
            <span>Unit 5: B-Tree Indexing & LSM</span>
          </button>
          <button type="button" onClick={() => setActiveNote("db")} className={`w-full text-left px-2.5 py-2 rounded flex items-center space-x-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${activeNote === "db" ? "bg-indigo-600/20 text-indigo-300 font-medium" : "hover:bg-slate-900"}`}>
            <FileText className="w-4 h-4"/>
            <span>Assignment 3 Solutions & Rubric</span>
          </button>

          <div className="pt-4 text-[10px] font-bold uppercase tracking-wider text-slate-500 px-2 py-1">
            Study Checklist
          </div>
          <div className="px-2 space-y-2 text-slate-300 text-[11px]">
            <label className="flex items-center space-x-2">
              <input type="checkbox" defaultChecked className="rounded bg-slate-900 border-slate-700"/>
              <span>Review Leader Election Heartbeats</span>
            </label>
            <label className="flex items-center space-x-2">
              <input type="checkbox" defaultChecked className="rounded bg-slate-900 border-slate-700"/>
              <span>Prove safety property in 2PC</span>
            </label>
            <label className="flex items-center space-x-2">
              <input type="checkbox" className="rounded bg-slate-900 border-slate-700"/>
              <span>Complete Problem Set 4 before Friday</span>
            </label>
          </div>
        </aside>

        {/* Content Viewer */}
        <main className="flex-1 p-8 overflow-y-auto bg-slate-900">
          <div className="max-w-3xl mx-auto space-y-6">
            {activeNote === "sys" && (<>
                <div className="border-b border-slate-800 pb-4">
                  <div className="text-xs text-indigo-400 font-mono">
                    Module 4.2 / Consensus Protocols
                  </div>
                  <h1 className="text-2xl font-bold text-white mt-1">
                    Raft Consensus: Log Replication and Leader Election
                  </h1>
                  <p className="text-xs text-slate-400 mt-1">
                    Prof. V. Ramanathan • Department of Computer Science
                  </p>
                </div>

                <div className="prose prose-invert max-w-none text-slate-300 text-sm leading-relaxed space-y-4">
                  <p>
                    In distributed systems, consensus algorithms ensure that a cluster of machines
                    can agree on values even in the presence of network partitions and node
                    failures. Raft decomposes consensus into three independent sub-problems:
                  </p>
                  <ul className="list-disc pl-5 space-y-1.5 text-slate-300">
                    <li>
                      <strong className="text-white">Leader Election:</strong> When the existing
                      leader fails, a new leader must be elected through randomized election
                      timeouts.
                    </li>
                    <li>
                      <strong className="text-white">Log Replication:</strong> The leader accepts
                      log entries from clients, propagates them across the cluster, and instructs
                      replicas when it is safe to apply them.
                    </li>
                    <li>
                      <strong className="text-white">Safety:</strong> If any server has applied a
                      particular log entry at an index, no other server will ever apply a different
                      log entry for the same index.
                    </li>
                  </ul>

                  <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 font-mono text-xs text-emerald-400 space-y-1">
                    <div className="text-slate-500">
                      // Pseudocode: Candidate RequestVote RPC handler
                    </div>
                    <div>
                      receiver.Term &lt; candidate.Term &#8594; update term, state = Follower
                    </div>
                    <div>
                      if (votedFor == null || votedFor == candidateId) and candidateLog &gt;=
                      localLog:
                    </div>
                    <div className="pl-4">grantVote = true</div>
                    <div className="pl-4">resetElectionTimer()</div>
                  </div>

                  <p>
                    Key takeaway: Randomized election timers (typically 150ms - 300ms) prevent
                    split-vote scenarios where multiple candidates split the majority votes equally.
                  </p>
                </div>
              </>)}

            {activeNote === "algo" && (<>
                <div className="border-b border-slate-800 pb-4">
                  <div className="text-xs text-indigo-400 font-mono">
                    Module 5.1 / Storage Engines
                  </div>
                  <h1 className="text-2xl font-bold text-white mt-1">
                    Log-Structured Merge-Trees (LSM) vs B-Trees
                  </h1>
                  <p className="text-xs text-slate-400 mt-1">
                    Storage Internals • Database Architecture
                  </p>
                </div>
                <div className="text-slate-300 text-sm leading-relaxed space-y-3">
                  <p>
                    Traditional relational databases like PostgreSQL utilize B-Tree indices
                    optimized for read-heavy workloads with page-based in-place updates. In
                    contrast, modern write-intensive engines (e.g., RocksDB, Cassandra) utilize
                    LSM-trees.
                  </p>
                  <p>
                    LSM-trees buffer writes in an in-memory MemTable (skip list) and append them
                    sequentially to disk as immutable SSTables, avoiding expensive random I/O
                    operations.
                  </p>
                </div>
              </>)}

            {activeNote === "db" && (<>
                <div className="border-b border-slate-800 pb-4">
                  <div className="text-xs text-indigo-400 font-mono">
                    Problem Set 3 / Academic Rubric
                  </div>
                  <h1 className="text-2xl font-bold text-white mt-1">
                    Assignment 3: Transaction Isolation Levels
                  </h1>
                </div>
                <p className="text-slate-300 text-sm">
                  Reviewing Snapshot Isolation vs Serializable Snapshot Isolation (SSI). Submissions
                  are due on GitHub Classroom before 11:59 PM.
                </p>
              </>)}

            {/* Quick Unhide helper at bottom */}
            <div className="pt-8 border-t border-slate-800 flex justify-between items-center text-xs text-slate-500">
              <span>
                Press <kbd className="px-1.5 py-0.5 bg-slate-800 rounded text-slate-400">Esc</kbd>{" "}
                or click button below to restore session
              </span>
              <button onClick={onUnlock} className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-xs transition">
                Return to StreakMates
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>);
};
