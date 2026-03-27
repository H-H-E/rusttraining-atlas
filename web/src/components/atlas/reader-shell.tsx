"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Bookmark, ChevronLeft, ChevronRight, Menu, NotebookPen, PanelRight, Search } from "lucide-react";

import { useAtlas } from "@/components/atlas/atlas-provider";
import { AtlasLink } from "@/components/ui/atlas-link";
import type { AtlasBookManifest, AtlasChapterSummary, AtlasHeading } from "@/lib/atlas/types";

export function ReaderShell({
  article,
  book,
  chapter,
  nextChapter,
  outline,
  previousChapter,
}: {
  article: ReactNode;
  book: AtlasBookManifest;
  chapter: AtlasChapterSummary;
  nextChapter: AtlasChapterSummary | null;
  outline: AtlasHeading[];
  previousChapter: AtlasChapterSummary | null;
}) {
  const { saveLastVisited, saveNote, saveProgress, state, toggleBookmark } = useAtlas();
  const [navOpen, setNavOpen] = useState(false);
  const [outlineOpen, setOutlineOpen] = useState(false);
  const [noteDraft, setNoteDraft] = useState({
    chapterId: chapter.chapterId,
    text: state.notes[chapter.chapterId]?.text ?? "",
  });
  const lastSavedRef = useRef<{ anchor: string | null; percentBucket: number } | null>(null);

  const chapterRoute = `/books/${book.slug}/${chapter.chapterSlug}`;
  const bookmarked = state.bookmarks.some((bookmark) => bookmark.route === chapterRoute);

  useEffect(() => {
    const headings = Array.from(document.querySelectorAll<HTMLElement>("main article [id]"));
    let rafId = 0;

    function updateReadingState() {
      const viewportHeight = window.innerHeight || 1;
      const percent = Math.min(
        100,
        Math.max(0, ((window.scrollY + viewportHeight) / Math.max(document.body.scrollHeight, viewportHeight)) * 100),
      );
      const activeHeading = headings
        .map((element) => ({ element, top: element.getBoundingClientRect().top }))
        .filter((entry) => entry.top <= 180)
        .sort((left, right) => right.top - left.top)[0]?.element;

      const anchor = activeHeading?.id ?? null;
      const timestamp = new Date().toISOString();
      const percentBucket = Math.round(percent / 5) * 5;
      const lastSaved = lastSavedRef.current;

      if (lastSaved && lastSaved.anchor === anchor && lastSaved.percentBucket === percentBucket) {
        return;
      }

      lastSavedRef.current = { anchor, percentBucket };

      saveProgress({
        chapterId: chapter.chapterId,
        currentHeading: anchor,
        lastReadAt: timestamp,
        percent: percentBucket,
        route: chapterRoute,
      });
      saveLastVisited({
        anchor,
        bookSlug: book.slug,
        bookTitle: book.title,
        chapterId: chapter.chapterId,
        chapterTitle: chapter.title,
        route: anchor ? `${chapterRoute}#${anchor}` : chapterRoute,
        visitedAt: timestamp,
      });
    }

    function scheduleReadingState() {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        updateReadingState();
      });
    }

    scheduleReadingState();
    window.addEventListener("scroll", scheduleReadingState, { passive: true });
    window.addEventListener("hashchange", scheduleReadingState);
    return () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener("scroll", scheduleReadingState);
      window.removeEventListener("hashchange", scheduleReadingState);
    };
  }, [book.slug, book.title, chapter.chapterId, chapter.title, chapterRoute, saveLastVisited, saveProgress]);

  const noteValue =
    noteDraft.chapterId === chapter.chapterId ? noteDraft.text : (state.notes[chapter.chapterId]?.text ?? "");

  useEffect(() => {
    lastSavedRef.current = null;
  }, [chapter.chapterId]);

  const chapterProgress = state.chapterProgress[chapter.chapterId]?.percent ?? 0;

  return (
    <div className="atlas-reader-grid">
      <aside className={`atlas-reader-nav ${navOpen ? "atlas-reader-nav-open" : ""}`}>
        <div className="sticky top-24 space-y-6">
          <div>
            <p className="atlas-kicker">{book.pathLabel}</p>
            <h2 className="text-xl font-[family:var(--font-display)] text-[color:var(--atlas-ink)]">{book.title}</h2>
            <p className="mt-2 text-sm leading-6 text-[color:var(--atlas-muted)]">{book.description}</p>
          </div>
          <nav className="space-y-3">
            {book.summaryParts.map((part) => (
              <div key={part.title ?? "overview"} className="space-y-2">
                {part.title && <p className="text-xs uppercase tracking-[0.18em] text-[color:var(--atlas-muted)]">{part.title}</p>}
                <div className="space-y-1">
                  {part.chapters.map((entry) => (
                    <AtlasLink
                      key={entry.chapterId}
                      href={`/books/${entry.bookSlug}/${entry.chapterSlug}`}
                      native
                      className={`atlas-reader-link ${entry.chapterId === chapter.chapterId ? "atlas-reader-link-active" : ""}`}
                    >
                      <span>{entry.summaryLabel}</span>
                      {state.chapterProgress[entry.chapterId] && <span className="atlas-reader-progress-dot" />}
                    </AtlasLink>
                  ))}
                </div>
              </div>
            ))}
          </nav>
        </div>
      </aside>

      <main className="min-w-0">
        <div className="sticky top-[4.4rem] z-20 -mx-2 mb-8 rounded-full border border-[color:var(--atlas-border)] bg-[color:var(--atlas-surface)]/92 px-4 py-3 backdrop-blur">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-[color:var(--atlas-muted)]">{book.title}</p>
              <p className="font-medium text-[color:var(--atlas-ink)]">{chapter.title}</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  toggleBookmark({
                    chapterId: chapter.chapterId,
                    createdAt: new Date().toISOString(),
                    label: `${book.title} · ${chapter.title}`,
                    route: chapterRoute,
                  })
                }
                className={`atlas-reader-toolbar ${bookmarked ? "atlas-reader-toolbar-active" : ""}`}
              >
                <Bookmark className="h-4 w-4" />
                Bookmark
              </button>
              <button type="button" onClick={() => setNavOpen((value) => !value)} className="atlas-reader-toolbar lg:hidden">
                <Menu className="h-4 w-4" />
                Contents
              </button>
              <button type="button" onClick={() => setOutlineOpen((value) => !value)} className="atlas-reader-toolbar xl:hidden">
                <PanelRight className="h-4 w-4" />
                Context
              </button>
            </div>
          </div>
          <div className="mt-3 h-1.5 rounded-full bg-[color:var(--atlas-border)]">
            <div className="h-1.5 rounded-full bg-[color:var(--atlas-accent)]" style={{ width: `${chapterProgress}%` }} />
          </div>
        </div>

        <article className="min-w-0">{article}</article>

        <div className="mt-10 grid gap-3 sm:grid-cols-2">
          {previousChapter ? (
            <AtlasLink href={`/books/${previousChapter.bookSlug}/${previousChapter.chapterSlug}`} native className="atlas-nav-card">
              <ChevronLeft className="h-4 w-4" />
              <div>
                <p className="atlas-kicker">Previous</p>
                <p className="text-[color:var(--atlas-ink)]">{previousChapter.summaryLabel}</p>
              </div>
            </AtlasLink>
          ) : (
            <div className="atlas-nav-card atlas-nav-card-empty">Beginning of book</div>
          )}
          {nextChapter ? (
            <AtlasLink href={`/books/${nextChapter.bookSlug}/${nextChapter.chapterSlug}`} native className="atlas-nav-card justify-end text-right">
              <div>
                <p className="atlas-kicker">Next</p>
                <p className="text-[color:var(--atlas-ink)]">{nextChapter.summaryLabel}</p>
              </div>
              <ChevronRight className="h-4 w-4" />
            </AtlasLink>
          ) : (
            <div className="atlas-nav-card atlas-nav-card-empty">You reached the end of this book</div>
          )}
        </div>
      </main>

      <aside className={`atlas-reader-side ${outlineOpen ? "atlas-reader-side-open" : ""}`}>
        <div className="sticky top-24 space-y-6">
          <section className="atlas-panel-shell">
            <p className="atlas-kicker">Outline</p>
            <div className="space-y-2">
              {outline.map((heading) => (
                <a
                  key={heading.slug}
                  href={`#${heading.slug}`}
                  className={`block text-sm leading-6 ${heading.depth >= 3 ? "pl-4" : ""} text-[color:var(--atlas-muted)] transition hover:text-[color:var(--atlas-ink)]`}
                >
                  {heading.text}
                </a>
              ))}
            </div>
          </section>

          <section className="atlas-panel-shell">
            <p className="atlas-kicker">What this chapter covers</p>
            <div className="space-y-2">
              {(chapter.whatYouWillLearn.length > 0 ? chapter.whatYouWillLearn : chapter.whatYouWillPractice).map((item) => (
                <p key={item} className="text-sm leading-6 text-[color:var(--atlas-muted)]">
                  {item}
                </p>
              ))}
            </div>
          </section>

          <section className="atlas-panel-shell">
            <p className="atlas-kicker">Chapter note</p>
            <textarea
              value={noteValue}
              onChange={(event) =>
                setNoteDraft({
                  chapterId: chapter.chapterId,
                  text: event.target.value,
                })
              }
              onBlur={() =>
                saveNote({
                  chapterId: chapter.chapterId,
                  route: chapterRoute,
                  text: noteValue,
                  updatedAt: new Date().toISOString(),
                })
              }
              placeholder="Capture takeaways, follow-ups, or a code pattern worth revisiting."
              className="min-h-40 w-full rounded-[1rem] border border-[color:var(--atlas-border)] bg-[color:var(--atlas-surface)] p-4 text-sm leading-6 text-[color:var(--atlas-ink)] outline-none"
            />
          </section>
        </div>
      </aside>

      <div className="atlas-mobile-bar xl:hidden">
        <button type="button" onClick={() => setNavOpen((value) => !value)} className="atlas-mobile-tool">
          <Menu className="h-4 w-4" />
          Contents
        </button>
        <button type="button" onClick={() => setOutlineOpen((value) => !value)} className="atlas-mobile-tool">
          <NotebookPen className="h-4 w-4" />
          Context
        </button>
        <AtlasLink href="/workspace" native className="atlas-mobile-tool">
          <Search className="h-4 w-4" />
          Workspace
        </AtlasLink>
      </div>
    </div>
  );
}
