"use client";

import { Bookmark, ChevronRight, LibraryBig, NotebookTabs } from "lucide-react";

import { useAtlas } from "@/components/atlas/atlas-provider";
import { AtlasLink } from "@/components/ui/atlas-link";

export function ContinueLearning() {
  const { initialized, state } = useAtlas();

  if (!initialized || !state.lastVisited) {
    return (
      <section className="atlas-panel-shell">
        <p className="atlas-kicker">Continue learning</p>
        <h2 className="atlas-section-title">Atlas becomes personal after your first chapter.</h2>
        <p className="atlas-section-copy">
          Progress, notes, bookmarks, and snippet drafts stay in your browser and can be exported whenever you want a backup.
        </p>
      </section>
    );
  }

  return (
    <section className="atlas-panel-shell">
      <p className="atlas-kicker">Continue learning</p>
      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <AtlasLink
          href={state.lastVisited.route}
          prefetch
          className="rounded-[1.6rem] border border-[color:var(--atlas-border-strong)] bg-[color:var(--atlas-panel)] p-5 transition hover:-translate-y-0.5"
        >
          <p className="text-xs uppercase tracking-[0.18em] text-[color:var(--atlas-muted)]">{state.lastVisited.bookTitle}</p>
          <h2 className="mt-2 font-[family:var(--font-display)] text-3xl leading-tight text-[color:var(--atlas-ink)]">
            {state.lastVisited.chapterTitle}
          </h2>
          <p className="mt-3 text-sm leading-6 text-[color:var(--atlas-muted)]">
            Resume from your last location and continue with the exact section you were reading.
          </p>
          <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-[color:var(--atlas-ink)]">
            Resume chapter
            <ChevronRight className="h-4 w-4" />
          </span>
        </AtlasLink>

        <div className="grid gap-3">
          <StatCard icon={LibraryBig} label="Tracked chapters" value={Object.keys(state.chapterProgress).length.toString()} />
          <StatCard icon={Bookmark} label="Bookmarks" value={state.bookmarks.length.toString()} />
          <StatCard icon={NotebookTabs} label="Saved notes" value={Object.keys(state.notes).length.toString()} />
        </div>
      </div>
    </section>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Bookmark;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-[1.35rem] border border-[color:var(--atlas-border)] bg-[color:var(--atlas-panel)] p-4">
      <Icon className="h-4 w-4 text-[color:var(--atlas-muted)]" />
      <p className="mt-4 text-3xl font-[family:var(--font-display)] text-[color:var(--atlas-ink)]">{value}</p>
      <p className="mt-1 text-sm text-[color:var(--atlas-muted)]">{label}</p>
    </div>
  );
}
