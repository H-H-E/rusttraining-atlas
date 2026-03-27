import type { Metadata } from "next";
import { BookOpenText, Cable, Code2, ExternalLink } from "lucide-react";
import { notFound } from "next/navigation";

import { MarkdownArticle } from "@/components/atlas/markdown-article";
import { ReaderShell } from "@/components/atlas/reader-shell";
import { AtlasLink } from "@/components/ui/atlas-link";
import {
  getBookBySlug,
  getChapterDocument,
  getChapterSummary,
  getCorpus,
  getPreviousAndNextChapters,
  getRouteMap,
} from "@/lib/atlas/content";

type PageProps = {
  params: Promise<{
    bookSlug: string;
    chapterSlug: string;
  }>;
};

export async function generateStaticParams() {
  return getCorpus().chapters.map((chapter) => ({
    bookSlug: chapter.bookSlug,
    chapterSlug: chapter.chapterSlug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { bookSlug, chapterSlug } = await params;
  const chapter = getChapterSummary(bookSlug, chapterSlug);

  if (!chapter) {
    return { title: "Chapter not found" };
  }

  return {
    title: chapter.title,
    description: chapter.excerpt,
  };
}

export default async function ChapterPage({ params }: PageProps) {
  const { bookSlug, chapterSlug } = await params;
  const book = getBookBySlug(bookSlug);
  const chapter = getChapterSummary(bookSlug, chapterSlug);

  if (!book || !chapter) {
    notFound();
  }

  const document = await getChapterDocument(bookSlug, chapterSlug);
  const siblings = getPreviousAndNextChapters(bookSlug, chapterSlug);
  const routeMap = getRouteMap();
  const outline = (document.sectionHeadings.length > 0 ? document.sectionHeadings : document.headings).filter(
    (heading) => heading.depth <= 3,
  );
  const companionRoutes = document.crossBookRoutes.slice(0, 4);
  const externalLinks = document.externalLinks.slice(0, 4);

  return (
    <div className="atlas-shell-stack">
      <ReaderShell
        book={book}
        chapter={chapter}
        nextChapter={siblings.next}
        previousChapter={siblings.previous}
        outline={outline}
        article={
          <div className="space-y-8">
            <div className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
              <section className="atlas-panel-shell">
                <p className="atlas-kicker">Chapter at a glance</p>
                <div className="grid gap-4 sm:grid-cols-3">
                  <ChapterMetric icon={BookOpenText} label="Reading time" value={`${chapter.readingTimeMinutes} min`} />
                  <ChapterMetric icon={Code2} label="Rust blocks" value={chapter.rustBlockCount.toString()} />
                  <ChapterMetric icon={Cable} label="Exercises" value={chapter.exerciseCount.toString()} />
                </div>
              </section>

              <section className="atlas-panel-shell">
                <p className="atlas-kicker">Companion routes</p>
                <div className="space-y-3">
                  {companionRoutes.length === 0 ? (
                    <p className="text-sm leading-7 text-[color:var(--atlas-muted)]">
                      This chapter stands on its own. When the markdown references another book, Atlas will surface the
                      route here.
                    </p>
                  ) : (
                    companionRoutes.map((route) => (
                      <AtlasLink key={route} href={route} className="atlas-list-link">
                        {resolveRouteLabel(routeMap, route)}
                      </AtlasLink>
                    ))
                  )}
                  {externalLinks.map((href) => (
                    <a
                      key={href}
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      className="atlas-list-link inline-flex items-center justify-between gap-3"
                    >
                      <span className="truncate">{href}</span>
                      <ExternalLink className="h-4 w-4 shrink-0" />
                    </a>
                  ))}
                </div>
              </section>
            </div>

            <MarkdownArticle
              bookSlug={bookSlug}
              chapterId={chapter.chapterId}
              chapterSlug={chapterSlug}
              content={document.content}
              preferredPlaygroundUrl={chapter.playgroundLinks[0]}
            />
          </div>
        }
      />
    </div>
  );
}

function ChapterMetric({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof BookOpenText;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-[1.15rem] border border-[color:var(--atlas-border)] px-4 py-4">
      <Icon className="h-4 w-4 text-[color:var(--atlas-muted)]" />
      <p className="mt-3 text-[11px] uppercase tracking-[0.18em] text-[color:var(--atlas-muted)]">{label}</p>
      <p className="mt-2 text-2xl font-[family:var(--font-display)] text-[color:var(--atlas-ink)]">{value}</p>
    </div>
  );
}

function resolveRouteLabel(routeMap: Record<string, string>, route: string) {
  const matched = Object.entries(routeMap).find(([, mappedRoute]) => mappedRoute === route)?.[0] ?? route;
  return matched
    .replace(/\/src\//g, " / ")
    .replace(/\.md$/i, "")
    .replace(/-book/g, " book")
    .replace(/-/g, " ");
}
