"use client";

import { useDeferredValue, useEffect, useMemo, useState, type KeyboardEvent } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";

import { AtlasLink } from "@/components/ui/atlas-link";
import { useAtlas } from "@/components/atlas/atlas-provider";
import type { AtlasDifficulty, AtlasSearchItem, AtlasContentType } from "@/lib/atlas/types";

const difficultyOptions: Array<{ label: string; value: AtlasDifficulty | "all" }> = [
  { label: "Any difficulty", value: "all" },
  { label: "Beginner", value: "beginner" },
  { label: "Intermediate", value: "intermediate" },
  { label: "Advanced", value: "advanced" },
];

const contentOptions: Array<{ label: string; value: AtlasContentType | "all" }> = [
  { label: "All content", value: "all" },
  { label: "Chapters", value: "chapter" },
  { label: "Sections", value: "section" },
  { label: "Exercises", value: "exercise" },
  { label: "Solutions", value: "solution" },
  { label: "References", value: "reference" },
  { label: "Capstones", value: "capstone" },
];

export function SearchOverlay({
  open,
  onOpenChange,
}: {
  onOpenChange: (open: boolean) => void;
  open: boolean;
}) {
  const { rememberSearch, state } = useAtlas();
  const [loaded, setLoaded] = useState<AtlasSearchItem[] | null>(null);
  const [query, setQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [difficulty, setDifficulty] = useState<AtlasDifficulty | "all">("all");
  const [contentType, setContentType] = useState<AtlasContentType | "all">("all");
  const [bookSlug, setBookSlug] = useState("all");
  const deferredQuery = useDeferredValue(query);

  useEffect(() => {
    if (!open || loaded) return;
    let cancelled = false;
    import("@/generated/search-index.json").then((module) => {
      if (!cancelled) {
        setLoaded(module.default as AtlasSearchItem[]);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [loaded, open]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent | globalThis.KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        onOpenChange(!open);
      }
      if (event.key === "Escape" && open) {
        onOpenChange(false);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onOpenChange, open]);

  const books = useMemo(() => {
    return Array.from(new Set((loaded ?? []).map((item) => item.bookSlug))).sort();
  }, [loaded]);

  const results = useMemo(() => {
    const entries = loaded ?? [];
    const normalized = deferredQuery.trim().toLowerCase();
    return entries
      .filter((item) => (bookSlug === "all" ? true : item.bookSlug === bookSlug))
      .filter((item) => (difficulty === "all" ? true : item.difficulty === difficulty))
      .filter((item) => (contentType === "all" ? true : item.contentType === contentType))
      .filter((item) => {
        if (!normalized) return true;
        const haystack = `${item.label} ${item.text} ${item.chapterTitle} ${item.bookTitle}`.toLowerCase();
        return haystack.includes(normalized);
      })
      .slice(0, 24);
  }, [bookSlug, contentType, deferredQuery, difficulty, loaded]);

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-[color:var(--atlas-night)]/65 px-4 py-8 backdrop-blur-sm">
      <div className="max-h-[88vh] w-full max-w-4xl overflow-hidden rounded-[2rem] border border-[color:var(--atlas-border-strong)] bg-[color:var(--atlas-surface)] shadow-[0_40px_100px_rgba(20,20,30,0.28)]">
        <div className="flex items-center gap-3 border-b border-[color:var(--atlas-border)] px-4 py-4 sm:px-6">
          <Search className="h-5 w-5 text-[color:var(--atlas-muted)]" />
          <input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search chapters, sections, exercises, or solutions"
            className="min-w-0 flex-1 bg-transparent text-base text-[color:var(--atlas-ink)] outline-none placeholder:text-[color:var(--atlas-muted)]"
          />
          <button
            type="button"
            onClick={() => setShowFilters((current) => !current)}
            className="inline-flex items-center gap-2 rounded-full border border-[color:var(--atlas-border)] px-3 py-2 text-sm text-[color:var(--atlas-muted)]"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </button>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[color:var(--atlas-border)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {showFilters && (
          <div className="grid gap-3 border-b border-[color:var(--atlas-border)] px-4 py-4 sm:grid-cols-3 sm:px-6">
            <select value={bookSlug} onChange={(event) => setBookSlug(event.target.value)} className="atlas-select">
              <option value="all">Any book</option>
              {books.map((entry) => (
                <option key={entry} value={entry}>
                  {entry}
                </option>
              ))}
            </select>
            <select
              value={difficulty}
              onChange={(event) => setDifficulty(event.target.value as AtlasDifficulty | "all")}
              className="atlas-select"
            >
              {difficultyOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <select
              value={contentType}
              onChange={(event) => setContentType(event.target.value as AtlasContentType | "all")}
              className="atlas-select"
            >
              {contentOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="grid max-h-[70vh] gap-0 overflow-auto md:grid-cols-[1.1fr_0.55fr]">
          <div className="divide-y divide-[color:var(--atlas-border)]">
            {results.length === 0 ? (
              <div className="px-6 py-10 text-sm text-[color:var(--atlas-muted)]">
                No matches yet. Try broader words like <span className="font-medium">ownership</span>,{" "}
                <span className="font-medium">Pin</span>, or <span className="font-medium">capstone</span>.
              </div>
            ) : (
              results.map((item) => (
                <AtlasLink
                  key={item.id}
                  href={item.route}
                  prefetch
                  onClick={() => {
                    rememberSearch(query);
                    onOpenChange(false);
                  }}
                  className="block px-6 py-4 transition hover:bg-[color:var(--atlas-panel)]"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-medium text-[color:var(--atlas-ink)]">{item.label}</p>
                    <span className="rounded-full border border-[color:var(--atlas-border)] px-2 py-1 text-[11px] uppercase tracking-[0.18em] text-[color:var(--atlas-muted)]">
                      {item.contentType}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-[color:var(--atlas-muted)]">{item.chapterTitle}</p>
                  <p className="mt-2 text-sm leading-6 text-[color:var(--atlas-muted)] line-clamp-2">{item.text}</p>
                </AtlasLink>
              ))
            )}
          </div>

          <aside className="border-t border-[color:var(--atlas-border)] px-6 py-5 md:border-t-0 md:border-l">
            <p className="text-xs uppercase tracking-[0.18em] text-[color:var(--atlas-muted)]">Recent searches</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {state.recentSearches.length === 0 ? (
                <p className="text-sm text-[color:var(--atlas-muted)]">Your recent Atlas queries will appear here.</p>
              ) : (
                state.recentSearches.map((entry) => (
                  <button
                    key={entry}
                    type="button"
                    onClick={() => setQuery(entry)}
                    className="rounded-full border border-[color:var(--atlas-border)] px-3 py-1 text-sm text-[color:var(--atlas-ink)]"
                  >
                    {entry}
                  </button>
                ))
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
