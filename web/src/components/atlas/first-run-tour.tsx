"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { ArrowRight, BookOpenText, Search, SquareTerminal, X } from "lucide-react";

import { AtlasLink } from "@/components/ui/atlas-link";
import { useAtlas } from "@/components/atlas/atlas-provider";
import type { AtlasBookManifest } from "@/lib/atlas/types";

const TOUR_KEY = "rusttraining-atlas-tour-dismissed";

export function FirstRunTour({ books }: { books: AtlasBookManifest[] }) {
  const { initialized, setPreferences, state } = useAtlas();
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const [dismissed, setDismissed] = useState(() => {
    if (typeof window === "undefined") return true;
    return window.localStorage.getItem(TOUR_KEY) === "true";
  });
  const recommendedBook = useMemo(() => books.find((book) => book.pathSlug === "c-cpp") ?? books[0], [books]);

  if (!mounted || !initialized || dismissed || state.lastVisited) {
    return null;
  }

  function closeTour(preferredPath?: string) {
    if (preferredPath) {
      setPreferences({ preferredPath });
    }
    window.localStorage.setItem(TOUR_KEY, "true");
    setDismissed(true);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[color:var(--atlas-night)]/40 px-4 py-6 backdrop-blur-sm sm:items-center">
      <section className="w-full max-w-3xl rounded-[2rem] border border-[color:var(--atlas-border-strong)] bg-[color:var(--atlas-surface)] p-6 shadow-[0_30px_90px_rgba(20,24,30,0.2)] sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="atlas-kicker">First time here</p>
            <h2 className="mt-4 font-[family:var(--font-display)] text-4xl leading-tight tracking-[-0.03em] text-[color:var(--atlas-ink)]">
              Start with one path, not the whole map.
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-8 text-[color:var(--atlas-muted)]">
              Atlas wraps a big curriculum. The fastest first session is: pick a bridge book, read the introduction, then
              use search and the workspace only after you have context.
            </p>
          </div>
          <button type="button" onClick={() => closeTour()} className="atlas-reader-toolbar" aria-label="Dismiss introduction">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <div className="rounded-[1.3rem] border border-[color:var(--atlas-border)] p-5">
            <BookOpenText className="h-5 w-5 text-[color:var(--atlas-muted)]" />
            <h3 className="mt-4 text-xl text-[color:var(--atlas-ink)]">1. Pick a bridge</h3>
            <p className="mt-2 text-sm leading-7 text-[color:var(--atlas-muted)]">
              Start with the background that matches you. For most systems work, the clearest route is the C/C++ bridge.
            </p>
          </div>
          <div className="rounded-[1.3rem] border border-[color:var(--atlas-border)] p-5">
            <SquareTerminal className="h-5 w-5 text-[color:var(--atlas-muted)]" />
            <h3 className="mt-4 text-xl text-[color:var(--atlas-ink)]">2. Read one chapter</h3>
            <p className="mt-2 text-sm leading-7 text-[color:var(--atlas-muted)]">
              The reader will then unlock resume state, bookmarks, notes, and snippet drafts for your browser.
            </p>
          </div>
          <div className="rounded-[1.3rem] border border-[color:var(--atlas-border)] p-5">
            <Search className="h-5 w-5 text-[color:var(--atlas-muted)]" />
            <h3 className="mt-4 text-xl text-[color:var(--atlas-ink)]">3. Use tools later</h3>
            <p className="mt-2 text-sm leading-7 text-[color:var(--atlas-muted)]">
              Search is best once you know the vocabulary. Workspace is where your notes and backups live after that.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <AtlasLink
            href={`/paths/${recommendedBook.pathSlug}`}
            native
            className="atlas-primary-button"
            onClick={() => closeTour(recommendedBook.pathSlug)}
          >
            Start with {recommendedBook.pathLabel}
            <ArrowRight className="h-4 w-4" />
          </AtlasLink>
          <AtlasLink href="/workspace" native className="atlas-secondary-button" onClick={() => closeTour()}>
            Open workspace anyway
          </AtlasLink>
        </div>
      </section>
    </div>
  );
}
