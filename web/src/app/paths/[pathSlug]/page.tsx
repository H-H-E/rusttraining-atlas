import type { Metadata } from "next";
import { ArrowRight, BookOpenText, Link2, TimerReset } from "lucide-react";
import { notFound } from "next/navigation";

import { MarkdownArticle } from "@/components/atlas/markdown-article";
import { AtlasLink } from "@/components/ui/atlas-link";
import {
  getAllPathSlugs,
  getBookDashboardHighlights,
  getBooksForPath,
  getChapterSummariesForBook,
  getCompanionBooks,
  getPathDescriptor,
} from "@/lib/atlas/content";

type PageProps = {
  params: Promise<{
    pathSlug: string;
  }>;
};

export async function generateStaticParams() {
  return Array.from(new Set(getAllPathSlugs())).map((pathSlug) => ({ pathSlug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { pathSlug } = await params;
  const descriptor = getPathDescriptor(pathSlug);

  if (!descriptor) {
    return {
      title: "Path not found",
    };
  }

  return {
    title: `${descriptor.label} Path`,
    description: descriptor.description,
  };
}

export default async function PathPage({ params }: PageProps) {
  const { pathSlug } = await params;
  const descriptor = getPathDescriptor(pathSlug);
  const books = getBooksForPath(pathSlug);
  const primaryBook = books[0];

  if (!descriptor || !primaryBook) {
    notFound();
  }

  const chapters = getChapterSummariesForBook(primaryBook.slug);
  const introChapter = chapters[0];
  const highlights = getBookDashboardHighlights(primaryBook);
  const companions = getCompanionBooks(primaryBook);

  return (
    <div className="atlas-shell-stack">
      <section className="grid gap-6 rounded-[2.2rem] border border-[color:var(--atlas-border-strong)] bg-[color:var(--atlas-surface)] px-6 py-7 shadow-[0_24px_80px_rgba(26,30,35,0.06)] lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-8">
        <div>
          <p className="atlas-kicker">{descriptor.label}</p>
          <h1 className="mt-4 max-w-4xl font-[family:var(--font-display)] text-5xl leading-[0.96] tracking-[-0.04em] text-[color:var(--atlas-ink)] sm:text-6xl">
            {descriptor.tagline}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-[color:var(--atlas-muted)]">{descriptor.description}</p>

          <div className="mt-7 flex flex-wrap gap-3">
            <AtlasLink href={`/books/${primaryBook.slug}`} prefetch className="atlas-primary-button">
              Open the book
              <ArrowRight className="h-4 w-4" />
            </AtlasLink>
            {introChapter && (
              <AtlasLink href={`/books/${primaryBook.slug}/${introChapter.chapterSlug}`} prefetch className="atlas-secondary-button">
                Read the introduction
              </AtlasLink>
            )}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
          <PathMetric icon={BookOpenText} label="Primary book" value={primaryBook.title} />
          <PathMetric icon={TimerReset} label="Estimated read time" value={`${primaryBook.totalReadingMinutes} minutes`} />
          <PathMetric icon={Link2} label="Companion books" value={companions.length > 0 ? companions.length.toString() : "None"} />
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="atlas-panel-shell">
          <p className="atlas-kicker">First stretch</p>
          <h2 className="atlas-section-title">What the first six stops on this path feel like</h2>
          <div className="mt-5 space-y-3">
            {chapters.slice(0, 6).map((chapter, index) => (
              <AtlasLink
                key={chapter.chapterId}
                href={`/books/${chapter.bookSlug}/${chapter.chapterSlug}`}
                prefetch={index < 2}
                className="flex items-start justify-between gap-4 rounded-[1.2rem] border border-[color:var(--atlas-border)] px-4 py-4 transition hover:bg-[color:var(--atlas-panel)]"
              >
                <div>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[color:var(--atlas-muted)]">{chapter.partTitle ?? "Path"}</p>
                  <p className="mt-1 text-lg text-[color:var(--atlas-ink)]">{chapter.summaryLabel}</p>
                  <p className="mt-2 text-sm leading-6 text-[color:var(--atlas-muted)]">{chapter.excerpt}</p>
                </div>
                <span className="rounded-full border border-[color:var(--atlas-border)] px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-[color:var(--atlas-muted)]">
                  {chapter.readingTimeMinutes} min
                </span>
              </AtlasLink>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <section className="atlas-panel-shell">
            <p className="atlas-kicker">Course shape</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <MiniStat label="Chapters" value={primaryBook.chapterCount.toString()} />
              <MiniStat label="Code-heavy" value={primaryBook.codeHeavyChapterCount.toString()} />
              <MiniStat label="Exercises" value={highlights.totalExercises.toString()} />
              <MiniStat label="Mermaid" value={primaryBook.mermaidChapterCount.toString()} />
            </div>
          </section>

          <section className="atlas-panel-shell">
            <p className="atlas-kicker">Featured chapters</p>
            <div className="space-y-3">
              {highlights.featured.slice(0, 4).map((chapter) => (
                <AtlasLink key={chapter.chapterId} href={`/books/${chapter.bookSlug}/${chapter.chapterSlug}`} className="atlas-list-link">
                  {chapter.summaryLabel}
                </AtlasLink>
              ))}
            </div>
          </section>
        </div>
      </section>

      {primaryBook.introDashboard.selfStudyMarkdown && introChapter && (
        <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="atlas-panel-shell">
            <p className="atlas-kicker">Self-study guide</p>
            <h2 className="atlas-section-title">Use the course like a guided syllabus, not just a pile of chapters.</h2>
            <p className="atlas-section-copy">
              The introduction already includes pacing, exercise advice, and checkpoints. Atlas promotes that guidance so it
              shapes your route before you disappear into the details.
            </p>
          </div>
          <section className="atlas-panel-shell">
            <MarkdownArticle
              compact
              bookSlug={primaryBook.slug}
              chapterId={`${primaryBook.slug}:self-study`}
              chapterSlug={introChapter.chapterSlug}
              content={primaryBook.introDashboard.selfStudyMarkdown}
            />
          </section>
        </section>
      )}

      {companions.length > 0 && (
        <section className="atlas-panel-shell">
          <p className="atlas-kicker">Companion routes</p>
          <div className="grid gap-3 md:grid-cols-2">
            {companions.map((book) => (
              <AtlasLink key={book.slug} href={`/books/${book.slug}`} className="rounded-[1.3rem] border border-[color:var(--atlas-border)] p-5 transition hover:bg-[color:var(--atlas-panel)]">
                <p className="atlas-kicker">{book.pathLabel}</p>
                <h2 className="mt-2 text-2xl text-[color:var(--atlas-ink)]">{book.title}</h2>
                <p className="mt-3 text-sm leading-7 text-[color:var(--atlas-muted)]">{book.pathDescription}</p>
              </AtlasLink>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function PathMetric({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof BookOpenText;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-[1.35rem] border border-[color:var(--atlas-border)] bg-[color:var(--atlas-panel)] p-5">
      <Icon className="h-4 w-4 text-[color:var(--atlas-muted)]" />
      <p className="mt-4 text-[11px] uppercase tracking-[0.18em] text-[color:var(--atlas-muted)]">{label}</p>
      <p className="mt-2 text-lg leading-7 text-[color:var(--atlas-ink)]">{value}</p>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[1.1rem] border border-[color:var(--atlas-border)] p-4">
      <p className="text-[11px] uppercase tracking-[0.18em] text-[color:var(--atlas-muted)]">{label}</p>
      <p className="mt-2 text-2xl font-[family:var(--font-display)] text-[color:var(--atlas-ink)]">{value}</p>
    </div>
  );
}
