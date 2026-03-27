"use client";

import { useMemo, useRef, useState } from "react";
import {
  ArchiveRestore,
  FileCode2,
  FileDown,
  FileUp,
  LibraryBig,
  MoonStar,
  NotebookPen,
  PlayCircle,
  SunMedium,
  Waves,
} from "lucide-react";

import { useAtlas } from "@/components/atlas/atlas-provider";
import { AtlasLink } from "@/components/ui/atlas-link";
import { backupFileSchema } from "@/lib/atlas/storage";
import type { AtlasBookManifest } from "@/lib/atlas/types";

export function WorkspaceDashboard({ books }: { books: AtlasBookManifest[] }) {
  const { exportBackup, importBackupMerge, importBackupReplace, setPreferences, state } = useAtlas();
  const [importSummary, setImportSummary] = useState<string | null>(null);
  const [pendingBackup, setPendingBackup] = useState<ReturnType<typeof backupFileSchema.parse> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const completion = useMemo(() => {
    return books.map((book) => {
      const visited = book.summaryParts.flatMap((part) => part.chapters).filter((chapter) => state.chapterProgress[chapter.chapterId]);
      return {
        label: book.title,
        progress: Math.round((visited.length / Math.max(1, book.chapterCount)) * 100),
        route: `/books/${book.slug}`,
      };
    });
  }, [books, state.chapterProgress]);
  const notes = useMemo(() => Object.values(state.notes).sort((left, right) => right.updatedAt.localeCompare(left.updatedAt)), [state.notes]);
  const snippetDrafts = useMemo(
    () => Object.values(state.snippetDrafts).sort((left, right) => right.updatedAt.localeCompare(left.updatedAt)),
    [state.snippetDrafts],
  );
  const recentChapters = useMemo(
    () => Object.values(state.chapterProgress).sort((left, right) => right.lastReadAt.localeCompare(left.lastReadAt)).slice(0, 5),
    [state.chapterProgress],
  );

  function downloadBackup() {
    const backup = exportBackup();
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `rusttraining-atlas-backup-v${backup.schemaVersion}.json`;
    anchor.click();
    window.URL.revokeObjectURL(url);
  }

  async function onImportFile(file: File) {
    const raw = await file.text();
    try {
      const parsed = backupFileSchema.parse(JSON.parse(raw));
      setPendingBackup(parsed);
      setImportSummary(
        `Backup from ${parsed.repoCommit} with ${parsed.learningState.bookmarks.length} bookmarks, ${
          Object.keys(parsed.learningState.notes).length
        } notes, and ${Object.keys(parsed.learningState.snippetDrafts).length} snippet drafts.`,
      );
    } catch {
      setPendingBackup(null);
      setImportSummary("That file does not match the Atlas backup format.");
    }
  }

  return (
    <div className="atlas-shell-stack">
      <section className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="atlas-panel-shell">
          <p className="atlas-kicker">Workspace</p>
          <h1 className="atlas-page-title">Your local study cockpit</h1>
          <p className="atlas-section-copy">
            Track progress, keep chapter notes, save snippet drafts, restore from exact chapter anchors, and carry everything
            forward with exportable backups.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
          <button type="button" onClick={downloadBackup} className="atlas-action-card">
            <FileDown className="h-4 w-4" />
            <span>Export backup</span>
          </button>
          <button type="button" onClick={() => inputRef.current?.click()} className="atlas-action-card">
            <FileUp className="h-4 w-4" />
            <span>Import backup</span>
          </button>
          <AtlasLink href="/" className="atlas-action-card">
            <ArchiveRestore className="h-4 w-4" />
            <span>Return home</span>
          </AtlasLink>
          <input
            ref={inputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) {
                void onImportFile(file);
              }
            }}
          />
        </div>
      </section>

      {importSummary && (
        <section className="atlas-panel-shell">
          <p className="atlas-kicker">Import summary</p>
          <p className="atlas-section-copy">{importSummary}</p>
          {pendingBackup && (
            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" onClick={() => importBackupMerge(pendingBackup)} className="atlas-primary-button">
                Merge backup
              </button>
              <button type="button" onClick={() => importBackupReplace(pendingBackup)} className="atlas-secondary-button">
                Replace current state
              </button>
            </div>
          )}
        </section>
      )}

      <section className="grid gap-4 xl:grid-cols-[1fr_1fr]">
        <section className="atlas-panel-shell">
          <p className="atlas-kicker">Resume</p>
          {state.lastVisited ? (
            <AtlasLink href={state.lastVisited.route} className="block rounded-[1.4rem] border border-[color:var(--atlas-border)] bg-[color:var(--atlas-panel)] p-5 transition hover:-translate-y-0.5">
              <p className="text-[11px] uppercase tracking-[0.18em] text-[color:var(--atlas-muted)]">{state.lastVisited.bookTitle}</p>
              <h2 className="mt-2 text-2xl text-[color:var(--atlas-ink)]">{state.lastVisited.chapterTitle}</h2>
              <p className="mt-3 text-sm leading-7 text-[color:var(--atlas-muted)]">
                Return to the exact section anchor Atlas last tracked for you.
              </p>
            </AtlasLink>
          ) : (
            <EmptyCard icon={PlayCircle} message="Read any chapter once and Atlas will offer an exact-place resume card here." />
          )}
        </section>

        <section className="atlas-panel-shell">
          <p className="atlas-kicker">Preferences</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() =>
                setPreferences({
                  preferredTheme: state.preferences.preferredTheme === "atlas-light" ? "atlas-night" : "atlas-light",
                })
              }
              className="flex items-center justify-between rounded-[1.2rem] border border-[color:var(--atlas-border)] px-4 py-4 text-left"
            >
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[color:var(--atlas-muted)]">Theme</p>
                <p className="mt-2 text-lg text-[color:var(--atlas-ink)]">
                  {state.preferences.preferredTheme === "atlas-light" ? "Warm light" : "Atlas night"}
                </p>
              </div>
              {state.preferences.preferredTheme === "atlas-light" ? (
                <SunMedium className="h-5 w-5 text-[color:var(--atlas-muted)]" />
              ) : (
                <MoonStar className="h-5 w-5 text-[color:var(--atlas-muted)]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setPreferences({ motionReduced: !state.preferences.motionReduced })}
              className="flex items-center justify-between rounded-[1.2rem] border border-[color:var(--atlas-border)] px-4 py-4 text-left"
            >
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[color:var(--atlas-muted)]">Motion</p>
                <p className="mt-2 text-lg text-[color:var(--atlas-ink)]">
                  {state.preferences.motionReduced ? "Reduced" : "Standard"}
                </p>
              </div>
              <Waves className="h-5 w-5 text-[color:var(--atlas-muted)]" />
            </button>
          </div>
        </section>
      </section>

      <section className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-4">
          <section className="atlas-panel-shell">
            <p className="atlas-kicker">Progress by book</p>
            <div className="space-y-4">
              {completion.map((entry) => (
                <AtlasLink key={entry.label} href={entry.route} className="block">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-medium text-[color:var(--atlas-ink)]">{entry.label}</span>
                    <span className="text-sm text-[color:var(--atlas-muted)]">{entry.progress}%</span>
                  </div>
                  <div className="mt-2 h-2 rounded-full bg-[color:var(--atlas-border)]">
                    <div className="h-2 rounded-full bg-[color:var(--atlas-accent)]" style={{ width: `${entry.progress}%` }} />
                  </div>
                </AtlasLink>
              ))}
            </div>
          </section>

          <section className="atlas-panel-shell">
            <p className="atlas-kicker">Recent chapters</p>
            {recentChapters.length === 0 ? (
              <EmptyCard icon={PlayCircle} message="Recent reading history will appear here after Atlas tracks a few chapters." />
            ) : (
              <div className="space-y-3">
                {recentChapters.map((chapter) => (
                  <AtlasLink key={chapter.route} href={chapter.route} className="atlas-list-link">
                    <span className="truncate">{chapter.route.replace("/books/", "")}</span>
                    <span className="shrink-0 text-[11px] uppercase tracking-[0.18em] text-[color:var(--atlas-muted)]">
                      {Math.round(chapter.percent)}%
                    </span>
                  </AtlasLink>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="grid gap-4">
          <section className="atlas-panel-shell">
            <p className="atlas-kicker">Bookmarks</p>
            {state.bookmarks.length === 0 ? (
              <EmptyCard icon={LibraryBig} message="Bookmarks created in the reader will appear here." />
            ) : (
              <div className="space-y-3">
                {state.bookmarks.map((bookmark) => (
                  <AtlasLink key={bookmark.route} href={bookmark.route} className="atlas-list-link">
                    {bookmark.label}
                  </AtlasLink>
                ))}
              </div>
            )}
          </section>

          <section className="atlas-panel-shell">
            <p className="atlas-kicker">Snippet drafts</p>
            {snippetDrafts.length === 0 ? (
              <EmptyCard icon={FileCode2} message="Editable Rust blocks show up here once you start experimenting with snippets." />
            ) : (
              <div className="space-y-3">
                {snippetDrafts.slice(0, 6).map((draft) => (
                  <AtlasLink key={draft.codeBlockId} href={draft.route} className="block rounded-[1.2rem] border border-[color:var(--atlas-border)] p-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm uppercase tracking-[0.16em] text-[color:var(--atlas-muted)]">{draft.language}</p>
                      <p className="text-xs text-[color:var(--atlas-muted)]">{new Date(draft.updatedAt).toLocaleDateString()}</p>
                    </div>
                    <pre className="mt-3 overflow-hidden text-xs leading-6 text-[color:var(--atlas-ink)]">
                      <code className="line-clamp-3">{draft.code}</code>
                    </pre>
                  </AtlasLink>
                ))}
              </div>
            )}
          </section>

          <section className="atlas-panel-shell">
            <p className="atlas-kicker">Notes</p>
            {notes.length === 0 ? (
              <EmptyCard icon={NotebookPen} message="Chapter notes stay local and are grouped here automatically." />
            ) : (
              <div className="space-y-4">
                {notes.map((note) => (
                  <AtlasLink key={note.chapterId} href={note.route} className="block rounded-[1.2rem] border border-[color:var(--atlas-border)] p-4">
                    <p className="text-sm text-[color:var(--atlas-muted)]">{note.chapterId}</p>
                    <p className="mt-2 line-clamp-3 text-sm leading-6 text-[color:var(--atlas-ink)]">{note.text}</p>
                  </AtlasLink>
                ))}
              </div>
            )}
          </section>
        </div>
      </section>
    </div>
  );
}

function EmptyCard({
  icon: Icon,
  message,
}: {
  icon: typeof LibraryBig;
  message: string;
}) {
  return (
    <div className="rounded-[1.2rem] border border-dashed border-[color:var(--atlas-border)] p-5 text-[color:var(--atlas-muted)]">
      <Icon className="h-4 w-4" />
      <p className="mt-3 text-sm leading-6">{message}</p>
    </div>
  );
}
