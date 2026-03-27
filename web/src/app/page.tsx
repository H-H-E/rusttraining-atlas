import { ArrowRight, Download, LibraryBig, Search, Sparkles } from "lucide-react";

import { ContinueLearning } from "@/components/atlas/continue-learning";
import { AsyncPollLab } from "@/components/atlas/labs/async-poll-lab";
import { OwnershipLab } from "@/components/atlas/labs/ownership-lab";
import { AtlasLink } from "@/components/ui/atlas-link";
import { getBooks, getCorpus } from "@/lib/atlas/content";

const PATH_ORDER = ["c-cpp", "csharp", "python", "async", "patterns", "correctness", "engineering"];

export default function HomePage() {
  const corpus = getCorpus();
  const books = [...getBooks()].sort(
    (left, right) => PATH_ORDER.indexOf(left.pathSlug) - PATH_ORDER.indexOf(right.pathSlug),
  );
  const starterBook = books[0];

  return (
    <div className="atlas-shell-stack">
      <section className="relative overflow-hidden rounded-[2.4rem] border border-[color:var(--atlas-border-strong)] bg-[linear-gradient(160deg,rgba(248,244,236,0.98),rgba(238,233,224,0.96))] px-6 py-8 shadow-[0_24px_80px_rgba(26,30,35,0.08)] sm:px-8 lg:px-10 lg:py-12">
        <div className="absolute inset-y-0 right-0 hidden w-[46%] border-l border-[color:var(--atlas-border)] opacity-60 lg:block" />
        <div className="absolute -right-18 top-10 h-56 w-56 rounded-full bg-[color:var(--atlas-accent)]/12 blur-3xl" />
        <div className="absolute bottom-0 left-[38%] h-px w-[44%] bg-[color:var(--atlas-border)]" />

        <div className="grid items-start gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="max-w-3xl">
            <p className="atlas-kicker">Learning atlas</p>
            <h1 className="mt-4 max-w-4xl font-[family:var(--font-display)] text-5xl leading-[0.95] tracking-[-0.04em] text-[color:var(--atlas-ink)] sm:text-6xl xl:text-7xl">
              Learn Rust from the background you already have.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-[color:var(--atlas-muted)] sm:text-lg">
              RustTraining Atlas turns Microsoft&apos;s seven-course curriculum into a local-first reading shell with
              exact-anchor resume, exportable study backups, fast search, and editable Rust snippets that stay in your
              browser.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <AtlasLink href={`/books/${starterBook.slug}`} prefetch className="atlas-primary-button">
                Start the atlas
                <ArrowRight className="h-4 w-4" />
              </AtlasLink>
              <AtlasLink href="/workspace" className="atlas-secondary-button">
                Open workspace
                <Download className="h-4 w-4" />
              </AtlasLink>
            </div>

            <div className="mt-10 grid gap-4 border-t border-[color:var(--atlas-border)] pt-6 sm:grid-cols-3">
              <Metric label="Books" value={corpus.books.length.toString()} />
              <Metric label="Routed chapters" value={corpus.chapters.length.toString()} />
              <Metric label="Pinned repo commit" value={corpus.repoCommit.slice(0, 7)} />
            </div>
          </div>

          <div className="grid gap-3">
            <div className="flex items-center justify-between gap-3">
              <p className="atlas-kicker">Choose your entry path</p>
              <span className="rounded-full border border-[color:var(--atlas-border)] px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-[color:var(--atlas-muted)]">
                7 tracks
              </span>
            </div>
            {books.map((book) => (
              <AtlasLink
                key={book.slug}
                href={`/paths/${book.pathSlug}`}
                prefetch={book.pathSlug === starterBook.pathSlug}
                className="group rounded-[1.6rem] border border-[color:var(--atlas-border)] bg-[color:var(--atlas-surface)]/90 p-5 transition duration-200 hover:-translate-y-0.5 hover:border-[color:var(--atlas-border-strong)] hover:bg-[color:var(--atlas-panel)]"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-[color:var(--atlas-muted)]">{book.pathLabel}</p>
                    <h2 className="mt-2 text-2xl leading-tight text-[color:var(--atlas-ink)]">{book.title}</h2>
                  </div>
                  <span
                    className="mt-1 h-3 w-3 rounded-full border border-black/5"
                    style={{ backgroundColor: book.accent }}
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-3 max-w-xl text-sm leading-7 text-[color:var(--atlas-muted)]">{book.pathDescription}</p>
                <div className="mt-4 flex flex-wrap items-center gap-4 text-xs uppercase tracking-[0.18em] text-[color:var(--atlas-muted)]">
                  <span>{book.chapterCount} chapters</span>
                  <span>{book.totalReadingMinutes} min</span>
                  <span>{book.codeHeavyChapterCount} code-heavy stops</span>
                </div>
              </AtlasLink>
            ))}
          </div>
        </div>
      </section>

      <ContinueLearning />

      <section className="grid gap-6 xl:grid-cols-[0.82fr_1.18fr]">
        <div className="atlas-panel-shell">
          <p className="atlas-kicker">Course constellation</p>
          <h2 className="atlas-page-title">One atlas, seven specialized books.</h2>
          <p className="atlas-section-copy">
            Start with the track that matches your current instincts, then branch into async, correctness, patterns, and
            engineering practice when the work asks for deeper language thinking.
          </p>
        </div>

        <div className="space-y-3">
          {books.map((book, index) => (
            <AtlasLink
              key={book.slug}
              href={`/books/${book.slug}`}
              prefetch={index < 2}
              className="group grid gap-4 rounded-[1.5rem] border border-[color:var(--atlas-border)] bg-[color:var(--atlas-surface)]/92 px-5 py-5 transition duration-200 hover:border-[color:var(--atlas-border-strong)] hover:bg-[color:var(--atlas-panel)] md:grid-cols-[0.9fr_1.1fr]"
            >
              <div className="flex items-start gap-4">
                <div
                  className="mt-1 h-12 w-3 rounded-full"
                  style={{ background: `linear-gradient(180deg, ${book.accent}, transparent)` }}
                  aria-hidden="true"
                />
                <div>
                  <p className="atlas-kicker">{book.pathLabel}</p>
                  <h3 className="mt-2 text-2xl leading-tight text-[color:var(--atlas-ink)]">{book.title}</h3>
                </div>
              </div>
              <div className="grid gap-3">
                <p className="text-sm leading-7 text-[color:var(--atlas-muted)]">{book.description}</p>
                <div className="grid gap-3 sm:grid-cols-3">
                  <StatPill label="Read time" value={`${book.totalReadingMinutes} min`} />
                  <StatPill label="Mermaid" value={`${book.mermaidChapterCount} chapters`} />
                  <StatPill label="Difficulty" value={book.difficultyCounts.advanced > 0 ? "Layered" : "Bridge"} />
                </div>
              </div>
            </AtlasLink>
          ))}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <FeaturePanel
          icon={Sparkles}
          title="Local-first learning state"
          copy="Progress, notes, bookmarks, solved exercises, and snippet drafts persist in browser storage and survive restarts."
        />
        <FeaturePanel
          icon={Search}
          title="Fast content search"
          copy="Search chapters, sections, exercises, solutions, and references from a static index that can jump straight to anchors."
        />
        <FeaturePanel
          icon={LibraryBig}
          title="Snippet-friendly reading"
          copy="Rust examples get edit, reset, copy, and Playground handoff, while non-Rust blocks stay lightweight and readable."
        />
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <OwnershipLab />
        <AsyncPollLab />
      </section>

      <section className="grid gap-6 rounded-[2rem] border border-[color:var(--atlas-border-strong)] bg-[color:var(--atlas-night)] px-6 py-7 text-white sm:px-8 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <p className="atlas-kicker text-white/60">Why Atlas</p>
          <h2 className="mt-3 max-w-3xl font-[family:var(--font-display)] text-4xl leading-tight tracking-[-0.03em] text-white sm:text-5xl">
            Keep the upstream books intact while building a better reading machine around them.
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <AtlasLink href={`/paths/${starterBook.pathSlug}`} prefetch className="rounded-[1.4rem] border border-white/15 bg-white/6 p-5 transition hover:bg-white/10">
            <p className="text-xs uppercase tracking-[0.18em] text-white/60">Recommended first route</p>
            <p className="mt-2 text-xl text-white">{starterBook.pathLabel}</p>
            <p className="mt-2 text-sm leading-7 text-white/70">{starterBook.pathDescription}</p>
          </AtlasLink>
          <AtlasLink href="/workspace" className="rounded-[1.4rem] border border-white/15 bg-white/6 p-5 transition hover:bg-white/10">
            <p className="text-xs uppercase tracking-[0.18em] text-white/60">Personal workspace</p>
            <p className="mt-2 text-xl text-white">Back up your study state</p>
            <p className="mt-2 text-sm leading-7 text-white/70">
              Export a JSON snapshot, import later, and keep local notes and code drafts portable.
            </p>
          </AtlasLink>
        </div>
      </section>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-[0.18em] text-[color:var(--atlas-muted)]">{label}</p>
      <p className="mt-2 text-3xl font-[family:var(--font-display)] text-[color:var(--atlas-ink)]">{value}</p>
    </div>
  );
}

function StatPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[1rem] border border-[color:var(--atlas-border)] px-3 py-3">
      <p className="text-[11px] uppercase tracking-[0.18em] text-[color:var(--atlas-muted)]">{label}</p>
      <p className="mt-1 text-sm font-medium text-[color:var(--atlas-ink)]">{value}</p>
    </div>
  );
}

function FeaturePanel({
  copy,
  icon: Icon,
  title,
}: {
  copy: string;
  icon: typeof Sparkles;
  title: string;
}) {
  return (
    <section className="atlas-panel-shell">
      <Icon className="h-4 w-4 text-[color:var(--atlas-muted)]" />
      <h2 className="mt-5 text-2xl text-[color:var(--atlas-ink)]">{title}</h2>
      <p className="mt-3 text-sm leading-7 text-[color:var(--atlas-muted)]">{copy}</p>
    </section>
  );
}

export const dynamic = "force-static";
