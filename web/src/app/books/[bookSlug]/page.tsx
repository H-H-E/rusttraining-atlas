import type { Metadata } from "next";
import { ArrowRight, ChartColumnIncreasing, Compass, FileCode2, PanelsTopLeft } from "lucide-react";
import { notFound } from "next/navigation";

import { MarkdownArticle } from "@/components/atlas/markdown-article";
import { AtlasLink } from "@/components/ui/atlas-link";
import {
  getBookBySlug,
  getBookDashboardHighlights,
  getBooks,
  getChapterSummariesForBook,
  getCompanionBooks,
} from "@/lib/atlas/content";

type PageProps = {
  params: Promise<{
    bookSlug: string;
  }>;
};

export async function generateStaticParams() {
  return getBooks().map((book) => ({ bookSlug: book.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { bookSlug } = await params;
  const book = getBookBySlug(bookSlug);

  if (!book) {
    return { title: "Book not found" };
  }

  return {
    title: book.title,
    description: book.description,
  };
}

export default async function BookPage({ params }: PageProps) {
  const { bookSlug } = await params;
  const book = getBookBySlug(bookSlug);

  if (!book) {
    notFound();
  }

  const chapters = getChapterSummariesForBook(book.slug);
  const introChapter = chapters[0];
  const highlights = getBookDashboardHighlights(book);
  const companions = getCompanionBooks(book);
  const introChapterSlug = introChapter?.chapterSlug ?? chapters[0]?.chapterSlug ?? "ch00-introduction";
  const chapterMapParts = book.summaryParts.filter((part) => part.chapters.length > 0);

  return (
    <div className="atlas-shell-stack">
      <section className="grid gap-6 rounded-[2.3rem] border border-[color:var(--atlas-border-strong)] bg-[color:var(--atlas-surface)] px-6 py-7 shadow-[0_24px_80px_rgba(26,30,35,0.06)] xl:grid-cols-[1.08fr_0.92fr] xl:px-8">
        <div>
          <p className="atlas-kicker">{book.pathLabel}</p>
          <h1 className="mt-4 max-w-4xl font-[family:var(--font-display)] text-5xl leading-[0.96] tracking-[-0.04em] text-[color:var(--atlas-ink)] sm:text-6xl">
            {book.title}
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-8 text-[color:var(--atlas-muted)]">{book.description}</p>

          <div className="mt-7 flex flex-wrap gap-3">
            {introChapter && (
              <AtlasLink href={`/books/${book.slug}/${introChapter.chapterSlug}`} prefetch className="atlas-primary-button">
                Start reading
                <ArrowRight className="h-4 w-4" />
              </AtlasLink>
            )}
            <AtlasLink href={`/paths/${book.pathSlug}`} className="atlas-secondary-button">
              <Compass className="h-4 w-4" />
              Path overview
            </AtlasLink>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <BookMetric icon={PanelsTopLeft} label="Chapter count" value={book.chapterCount.toString()} />
          <BookMetric icon={ChartColumnIncreasing} label="Read time" value={`${book.totalReadingMinutes} min`} />
          <BookMetric icon={FileCode2} label="Exercises" value={highlights.totalExercises.toString()} />
          <BookMetric icon={ChartColumnIncreasing} label="Mermaid-heavy chapters" value={book.mermaidChapterCount.toString()} />
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-4">
          {book.introDashboard.selfStudyMarkdown && (
            <section className="atlas-panel-shell">
              <p className="atlas-kicker">Self-study guide</p>
              <MarkdownArticle
                compact
                bookSlug={book.slug}
                chapterId={`${book.slug}:self-study`}
                chapterSlug={introChapterSlug}
                content={book.introDashboard.selfStudyMarkdown}
              />
            </section>
          )}

          {book.introDashboard.tocMarkdown && (
            <section className="atlas-panel-shell">
              <p className="atlas-kicker">{book.introDashboard.tocTitle ?? "Course map"}</p>
              <MarkdownArticle
                compact
                bookSlug={book.slug}
                chapterId={`${book.slug}:toc`}
                chapterSlug={introChapterSlug}
                content={book.introDashboard.tocMarkdown}
              />
            </section>
          )}
        </div>

        <section className="atlas-panel-shell">
          <p className="atlas-kicker">Chapter map</p>
          <h2 className="atlas-section-title">A dashboard view of the book instead of a flat table of contents.</h2>
          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            {chapterMapParts.map((part) => (
              <section key={part.title ?? "overview"} className="rounded-[1.3rem] border border-[color:var(--atlas-border)] bg-[color:var(--atlas-surface)]/70 p-4">
                <p className="text-[11px] uppercase tracking-[0.18em] text-[color:var(--atlas-muted)]">{part.title ?? "Overview"}</p>
                <div className="mt-3 space-y-2">
                  {part.chapters.map((chapter, index) => (
                    <AtlasLink
                      key={chapter.chapterId}
                      href={`/books/${chapter.bookSlug}/${chapter.chapterSlug}`}
                      prefetch={index === 0}
                      className="flex items-center justify-between gap-4 rounded-[1rem] px-3 py-3 transition hover:bg-[color:var(--atlas-panel)]"
                    >
                      <div>
                        <p className="text-sm font-medium text-[color:var(--atlas-ink)]">{chapter.summaryLabel}</p>
                        <p className="mt-1 text-xs uppercase tracking-[0.16em] text-[color:var(--atlas-muted)]">
                          {chapter.readingTimeMinutes} min
                          {chapter.exerciseCount > 0 ? ` • ${chapter.exerciseCount} exercises` : ""}
                        </p>
                      </div>
                      {chapter.hasMermaid && (
                        <span className="rounded-full border border-[color:var(--atlas-border)] px-2 py-1 text-[11px] uppercase tracking-[0.18em] text-[color:var(--atlas-muted)]">
                          Diagram
                        </span>
                      )}
                    </AtlasLink>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </section>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.92fr_1.08fr]">
        <div className="atlas-panel-shell">
          <p className="atlas-kicker">Featured chapters</p>
          <div className="space-y-3">
            {highlights.featured.length === 0 ? (
              <p className="atlas-section-copy">Atlas will highlight exercise-rich, code-heavy, and diagram-rich chapters here.</p>
            ) : (
              highlights.featured.map((chapter) => (
                <AtlasLink
                  key={chapter.chapterId}
                  href={`/books/${chapter.bookSlug}/${chapter.chapterSlug}`}
                  className="block rounded-[1.2rem] border border-[color:var(--atlas-border)] p-4 transition hover:bg-[color:var(--atlas-panel)]"
                >
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-lg text-[color:var(--atlas-ink)]">{chapter.summaryLabel}</p>
                    <span className="rounded-full border border-[color:var(--atlas-border)] px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-[color:var(--atlas-muted)]">
                      {chapter.readingTimeMinutes} min
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-[color:var(--atlas-muted)]">{chapter.excerpt}</p>
                </AtlasLink>
              ))
            )}
          </div>
        </div>

        <div className="space-y-4">
          {companions.length > 0 && (
            <section className="atlas-panel-shell">
              <p className="atlas-kicker">Companion books</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {companions.map((entry) => (
                  <AtlasLink key={entry.slug} href={`/books/${entry.slug}`} className="rounded-[1.2rem] border border-[color:var(--atlas-border)] p-4 transition hover:bg-[color:var(--atlas-panel)]">
                    <p className="atlas-kicker">{entry.pathLabel}</p>
                    <p className="mt-2 text-xl text-[color:var(--atlas-ink)]">{entry.title}</p>
                    <p className="mt-2 text-sm leading-6 text-[color:var(--atlas-muted)]">{entry.pathDescription}</p>
                  </AtlasLink>
                ))}
              </div>
            </section>
          )}

          <section className="atlas-panel-shell">
            <p className="atlas-kicker">Difficulty spread</p>
            <div className="space-y-4">
              {Object.entries(book.difficultyCounts).map(([difficulty, count]) => (
                <div key={difficulty}>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm capitalize text-[color:var(--atlas-ink)]">{difficulty}</span>
                    <span className="text-sm text-[color:var(--atlas-muted)]">{count}</span>
                  </div>
                  <div className="mt-2 h-2 rounded-full bg-[color:var(--atlas-border)]">
                    <div
                      className="h-2 rounded-full bg-[color:var(--atlas-accent)]"
                      style={{ width: `${(count / Math.max(1, book.chapterCount)) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </section>
    </div>
  );
}

function BookMetric({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof PanelsTopLeft;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-[1.3rem] border border-[color:var(--atlas-border)] bg-[color:var(--atlas-panel)] p-5">
      <Icon className="h-4 w-4 text-[color:var(--atlas-muted)]" />
      <p className="mt-4 text-[11px] uppercase tracking-[0.18em] text-[color:var(--atlas-muted)]">{label}</p>
      <p className="mt-2 text-2xl font-[family:var(--font-display)] text-[color:var(--atlas-ink)]">{value}</p>
    </div>
  );
}
