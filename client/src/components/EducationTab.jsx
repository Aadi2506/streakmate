import React, { useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { INITIAL_ARTICLES } from "@/lib/seedData";

export const EducationTab = () => {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [expandedArticle, setExpandedArticle] = useState(
    INITIAL_ARTICLES[0]?.id || null
  );

  const categories = [
    { id: "all", label: "All topics" },
    { id: "myths", label: "Myth busters" },
    { id: "habit_loops", label: "Dopamine & habits" },
    { id: "sleep", label: "Sleep & screentime" },
  ];

  const filteredArticles =
    selectedCategory === "all"
      ? INITIAL_ARTICLES
      : INITIAL_ARTICLES.filter((a) => a.category === selectedCategory);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 pb-16 pt-6 sm:px-6 lg:px-8 animate-fadeIn">
      {/* Header */}
      <div className="rounded-2xl border border-border/80 bg-card p-6 sm:p-8 shadow-sm space-y-2">
        <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>Evidence-based guides</span>
        </p>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Science, Neurobiology &amp; Myth-Busters
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Clear clinical context that replaces guilt and internet myths with
          verified science. The goal is intentional balance—not fear or shame.
        </p>
      </div>

      {/* Category Filter */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {categories.map((c) => {
          const isActive = selectedCategory === c.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedCategory(c.id)}
              className={[
                "whitespace-nowrap rounded-full border px-4 py-1.5 text-xs font-medium transition-colors",
                isActive
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-card text-muted-foreground hover:text-foreground",
              ].join(" ")}
            >
              {c.label}
            </button>
          );
        })}
      </div>

      {/* Myth vs Reality Grid */}
      <div className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-border/80 bg-border/80 md:grid-cols-2">
        {[
          {
            myth: "It causes blindness, hair loss, or permanent bone weakness.",
            reality:
              "No reliable medical evidence supports this. Hair loss is genetic/hormonal (DHT); vision and bones are unaffected.",
          },
          {
            myth: 'Quitting completely unlocks mystical "superpowers" & aura.',
            reality:
              "Real benefits are practical and grounded: deeper REM sleep, reclaimed study hours, and clearer daily focus.",
          },
          {
            myth: "Semen loss drains spinal fluid or permanently weakens the body.",
            reality:
              "The body continually replenishes fluids through normal metabolic processes. Nothing is depleted from the spine.",
          },
          {
            myth: "You must practice absolute lifelong abstinence.",
            reality:
              "Not required for everyone. Sustainable balance free from compulsive distraction is the healthy goal.",
          },
        ].map((item, i) => (
          <div key={i} className="space-y-3 bg-card p-5 sm:p-6">
            <div className="flex items-start gap-2.5 text-xs font-semibold text-foreground">
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
              <span>{item.myth}</span>
            </div>
            <div className="flex items-start gap-2.5 rounded-xl border border-border/70 bg-muted/30 p-3.5 text-xs leading-relaxed text-muted-foreground">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span className="text-foreground/90">{item.reality}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Articles Accordion */}
      <div className="space-y-3 pt-2">
        <h2 className="flex items-center gap-2 font-display text-sm font-semibold text-foreground">
          <BookOpen className="h-4 w-4 text-muted-foreground" />
          <span>Curated guides ({filteredArticles.length})</span>
        </h2>

        <div className="space-y-2.5">
          {filteredArticles.map((art) => {
            const isExpanded = expandedArticle === art.id;
            return (
              <div
                key={art.id}
                className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm"
              >
                <button
                  type="button"
                  onClick={() => setExpandedArticle(isExpanded ? null : art.id)}
                  className="flex w-full items-center justify-between gap-4 p-5 text-left transition-colors hover:bg-muted/30"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                      <span className="rounded-full border border-border bg-muted/50 px-2 py-0.5 font-mono text-[10px] font-medium text-foreground">
                        {art.readTime}
                      </span>
                      <span className="uppercase tracking-wider">
                        {art.category}
                      </span>
                    </div>
                    <h3 className="font-display text-sm font-semibold text-foreground sm:text-base">
                      {art.title}
                    </h3>
                    <p className="line-clamp-1 text-xs text-muted-foreground">
                      {art.summary}
                    </p>
                  </div>
                  {isExpanded ? (
                    <ChevronUp className="h-4 w-4 shrink-0 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
                  )}
                </button>

                {isExpanded && (
                  <div className="space-y-4 border-t border-border/70 px-5 pb-5 pt-4 text-xs leading-relaxed animate-fadeIn">
                    <div className="whitespace-pre-line rounded-xl border border-border/60 bg-muted/20 p-4 text-foreground/90 sm:p-5">
                      {art.content}
                    </div>
                    <div className="flex flex-col justify-between gap-2 text-[11px] text-muted-foreground sm:flex-row">
                      <span className="font-medium text-foreground">
                        Reviewed by: {art.reviewedBy}
                      </span>
                      <span>Citations: {art.citations.join(" · ")}</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
