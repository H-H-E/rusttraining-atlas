import { parse as parseToml } from "@iarna/toml";
import GithubSlugger from "github-slugger";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

import type {
  AtlasBookManifest,
  AtlasChapterDocument,
  AtlasChapterSummary,
  AtlasContentType,
  AtlasCorpus,
  AtlasDifficulty,
  AtlasRouteMap,
  AtlasSearchItem,
} from "../src/lib/atlas/types";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const appRoot = path.resolve(__dirname, "..");
const repoRoot = path.resolve(appRoot, "..");
const generatedRoot = path.join(appRoot, "src/generated");
const generatedChaptersRoot = path.join(generatedRoot, "chapters");

const BOOK_OVERRIDES = {
  "c-cpp-book": {
    accent: "#ba5a2a",
    category: "bridge",
    description: "Move semantics, RAII, FFI, embedded, and no_std for systems programmers.",
    pathDescription:
      "Bridge from manual memory, templates, and pointer discipline into Rust's ownership model without losing mechanical sympathy.",
    pathLabel: "C/C++ Bridge",
    pathSlug: "c-cpp",
    pathTagline: "For systems developers who want zero-cost safety without giving up control.",
  },
  "csharp-book": {
    accent: "#3761d3",
    category: "bridge",
    description: "Ownership, traits, async, and tooling through a C# and .NET lens.",
    pathDescription:
      "Translate managed-language habits into Rust patterns with special attention to ownership, traits, async, FFI, and tooling.",
    pathLabel: "C# Bridge",
    pathSlug: "csharp",
    pathTagline: "For .NET developers moving from GC comfort to compile-time guarantees.",
  },
  "python-book": {
    accent: "#4e8d58",
    category: "bridge",
    description: "Dynamic to static thinking, no-GIL concurrency, PyO3, and migration patterns.",
    pathDescription:
      "Move from dynamic Python ergonomics to explicit Rust structure while keeping iteration speed and practical migration paths.",
    pathLabel: "Python Bridge",
    pathSlug: "python",
    pathTagline: "For Python developers who want speed, safety, and clearer program shapes.",
  },
  "async-book": {
    accent: "#4fb8d2",
    category: "deep-dive",
    description: "Futures, poll, Pin, runtimes, cancellation safety, and production async.",
    pathDescription:
      "Deep-dive into Rust async from first principles through executors, runtime tradeoffs, and production patterns.",
    pathLabel: "Async Systems",
    pathSlug: "async",
    pathTagline: "For developers who need to understand Rust async beyond syntax sugar.",
  },
  "rust-patterns-book": {
    accent: "#da9d34",
    category: "advanced",
    description: "Type-state, channels, allocators, zero-copy, unsafe, and API design.",
    pathDescription:
      "Study reusable advanced Rust patterns for library design, systems code, and correctness-heavy APIs.",
    pathLabel: "Pattern Library",
    pathSlug: "patterns",
    pathTagline: "For Rustaceans who want sharper abstractions and stronger design instincts.",
  },
  "type-driven-correctness-book": {
    accent: "#9950e0",
    category: "expert",
    description: "Type-state, capability tokens, dimensional analysis, and compile-time guarantees.",
    pathDescription:
      "Push Rust's type system into protocol safety, hardware contracts, validated boundaries, and correctness-by-construction workflows.",
    pathLabel: "Correctness Lab",
    pathSlug: "correctness",
    pathTagline: "For engineers who want the compiler to eliminate whole bug classes.",
  },
  "engineering-book": {
    accent: "#3e9086",
    category: "practices",
    description: "Build scripts, supply chain, no_std, CI/CD, measurement, and production tooling.",
    pathDescription:
      "Operationalize Rust with release engineering, verification, cross-compilation, debugging, and production delivery practices.",
    pathLabel: "Engineering Playbook",
    pathSlug: "engineering",
    pathTagline: "For teams shipping Rust in real systems, not just studying syntax.",
  },
} as const;

const BOOK_ORDER = Object.keys(BOOK_OVERRIDES);

type SummaryPart = { title: string | null; chapters: SummaryChapter[] };
type SummaryChapter = {
  depth: number;
  file: string;
  title: string;
};

async function main() {
  await mkdir(generatedRoot, { recursive: true });
  await rm(generatedChaptersRoot, { recursive: true, force: true });
  await mkdir(generatedChaptersRoot, { recursive: true });

  const repoCommit = readRepoCommit();
  const books: AtlasBookManifest[] = [];
  const chapters: AtlasChapterSummary[] = [];
  const searchIndex: AtlasSearchItem[] = [];
  const routeMap: AtlasRouteMap = {};

  for (const bookSlug of BOOK_ORDER) {
    const bookDir = path.join(repoRoot, bookSlug);
    const bookToml = parseToml(await readFile(path.join(bookDir, "book.toml"), "utf8")) as {
      book: { title?: string };
    };
    const summaryMarkdown = await readFile(path.join(bookDir, "src/SUMMARY.md"), "utf8");
    const summaryParts = parseSummary(summaryMarkdown);
    const introPath = path.join(bookDir, "src/ch00-introduction.md");
    const introMarkdown = await maybeRead(introPath);
    const introSections = introMarkdown ? extractIntroSections(introMarkdown) : null;

    const bookOverride = BOOK_OVERRIDES[bookSlug as keyof typeof BOOK_OVERRIDES];
    const bookTitle = bookToml.book.title ?? humanizeBookSlug(bookSlug);
    const bookPartGroups: AtlasBookManifest["summaryParts"] = [];
    const chapterSummaries: AtlasChapterSummary[] = [];
    const companionBookSlugs = new Set<string>();
    const difficultyCounts: Record<AtlasDifficulty, number> = {
      advanced: 0,
      beginner: 0,
      intermediate: 0,
      unknown: 0,
    };

    let totalWordCount = 0;
    let totalReadingMinutes = 0;
    let mermaidChapterCount = 0;
    let codeHeavyChapterCount = 0;
    let chapterOrder = 0;

    for (const part of summaryParts) {
      const partChapters: AtlasChapterSummary[] = [];
      for (const item of part.chapters) {
        chapterOrder += 1;
        const sourcePath = path.join(bookDir, "src", item.file);
        const markdown = await readFile(sourcePath, "utf8");
        const chapterSlug = item.file.replace(/\.md$/i, "");
        const route = `/books/${bookSlug}/${chapterSlug}`;
        const doc = buildChapterDocument({
          bookSlug,
          bookTitle,
          chapterOrder,
          chapterSlug,
          markdown,
          pathSlug: bookOverride.pathSlug,
          partTitle: part.title,
          sourcePath: path.relative(repoRoot, sourcePath),
          summaryLabel: item.title,
          titleFromSummary: item.title,
        });

        doc.crossBookRoutes.forEach((linkedBook) => {
          const match = BOOK_ORDER.find((candidate) => linkedBook.startsWith(`/books/${candidate}`));
          if (match && match !== bookSlug) {
            companionBookSlugs.add(match);
          }
        });

        difficultyCounts[doc.difficulty] += 1;
        totalWordCount += doc.wordCount;
        totalReadingMinutes += doc.readingTimeMinutes;
        if (doc.hasMermaid) mermaidChapterCount += 1;
        if (doc.totalCodeBlockCount >= 4 || doc.rustBlockCount >= 3) {
          codeHeavyChapterCount += 1;
        }

        const summary = summarizeChapter(doc);
        chapters.push(summary);
        chapterSummaries.push(summary);
        partChapters.push(summary);
        routeMap[doc.sourcePath] = route;
        routeMap[path.posix.join(bookSlug, "src", item.file)] = route;

        for (const searchItem of buildSearchItems(doc)) {
          searchIndex.push(searchItem);
        }

        await writeFile(
          path.join(generatedChaptersRoot, `${bookSlug}__${chapterSlug}.json`),
          `${JSON.stringify(doc, null, 2)}\n`,
          "utf8",
        );
      }

      bookPartGroups.push({ chapters: partChapters, title: part.title });
    }

    const bookManifest: AtlasBookManifest = {
      accent: bookOverride.accent,
      category: bookOverride.category,
      chapterCount: chapterSummaries.length,
      codeHeavyChapterCount,
      companionBookSlugs: Array.from(companionBookSlugs),
      description: bookOverride.description,
      difficultyCounts,
      introDashboard: {
        introductionPath: introMarkdown ? `${bookSlug}/src/ch00-introduction.md` : null,
        introExcerpt: introSections?.introExcerpt ?? "",
        selfStudyMarkdown: introSections?.selfStudyMarkdown ?? null,
        tocMarkdown: introSections?.tocMarkdown ?? null,
        tocTitle: introSections?.tocTitle ?? null,
      },
      mermaidChapterCount,
      pathDescription: bookOverride.pathDescription,
      pathLabel: bookOverride.pathLabel,
      pathSlug: bookOverride.pathSlug,
      pathTagline: bookOverride.pathTagline,
      slug: bookSlug,
      summaryParts: bookPartGroups,
      title: bookTitle,
      totalReadingMinutes,
      wordCount: totalWordCount,
    };

    books.push(bookManifest);
  }

  const corpus: AtlasCorpus = { books, chapters, repoCommit };

  await writeFile(path.join(generatedRoot, "course-manifest.json"), `${JSON.stringify(corpus, null, 2)}\n`);
  await writeFile(path.join(generatedRoot, "chapter-manifest.json"), `${JSON.stringify(chapters, null, 2)}\n`);
  await writeFile(path.join(generatedRoot, "search-index.json"), `${JSON.stringify(searchIndex, null, 2)}\n`);
  await writeFile(path.join(generatedRoot, "route-map.json"), `${JSON.stringify(routeMap, null, 2)}\n`);

  console.log(`Generated Atlas content for ${books.length} books and ${chapters.length} chapters (${repoCommit}).`);
}

function buildChapterDocument(input: {
  bookSlug: string;
  bookTitle: string;
  chapterOrder: number;
  chapterSlug: string;
  markdown: string;
  partTitle: string | null;
  pathSlug: string;
  sourcePath: string;
  summaryLabel: string;
  titleFromSummary: string;
}): AtlasChapterDocument {
  const headings = extractHeadings(input.markdown);
  const titleRaw = headings[0]?.text ?? input.titleFromSummary;
  const title = normalizeTitle(titleRaw);
  const difficulty = detectDifficulty(input.markdown, titleRaw);
  const whatYouWillLearn = extractQuotedBulletSection(input.markdown, "What you'll learn");
  const whatYouWillPractice = extractQuotedBulletSection(input.markdown, "What you'll practice");
  const codeLanguages = extractCodeLanguages(input.markdown);
  const playgroundLinks = Array.from(input.markdown.matchAll(/https:\/\/play\.rust-lang\.org\/[^\s)]+/g)).map(
    ([match]) => match,
  );
  const crossBookRoutes = Array.from(
    new Set(
      extractMarkdownLinks(input.markdown)
        .map((link) => rewriteMarkdownLink(input.bookSlug, input.chapterSlug, link.href))
        .filter(
          (link): link is string =>
            typeof link === "string" &&
            link.startsWith("/books/") &&
            !link.startsWith(`/books/${input.bookSlug}/`),
        ),
    ),
  );
  const localLinks = Array.from(
    new Set(
      extractMarkdownLinks(input.markdown)
        .map((link) => rewriteMarkdownLink(input.bookSlug, input.chapterSlug, link.href))
        .filter((link): link is string => typeof link === "string" && !link.startsWith("http")),
    ),
  );
  const externalLinks = Array.from(
    new Set(
      extractMarkdownLinks(input.markdown)
        .map((link) => link.href)
        .filter((href) => /^https?:\/\//.test(href) && !href.includes("play.rust-lang.org")),
    ),
  );
  const contentPlain = stripMarkdown(input.markdown);
  const wordCount = countWords(contentPlain);
  const readingTimeMinutes = Math.max(1, Math.round(wordCount / 220));
  const detailsMatches = Array.from(input.markdown.matchAll(/<details[\s>]/g));
  const solutionCount = Array.from(input.markdown.matchAll(/<summary>[^<]*solution/gi)).length;
  const exerciseSignals =
    Array.from(input.markdown.matchAll(/\*\*(Starter|Challenge)\*\*/g)).length +
    Array.from(input.markdown.matchAll(/<summary>[^<]*exercise/gi)).length +
    Array.from(input.markdown.matchAll(/^#{2,6}\s+.*exercise/gi)).length;
  const mermaidCount = Array.from(input.markdown.matchAll(/^```mermaid$/gm)).length;
  const rustBlockCount = Array.from(input.markdown.matchAll(/^```rust$/gm)).length;
  const totalCodeBlockCount = Array.from(input.markdown.matchAll(/^```[\w-]*$/gm)).length;
  const excerpt = extractExcerpt(input.markdown);

  return {
    bookSlug: input.bookSlug,
    bookTitle: input.bookTitle,
    chapterId: `${input.bookSlug}:${input.chapterSlug}`,
    chapterSlug: input.chapterSlug,
    codeLanguages,
    content: input.markdown,
    contentPlain,
    contentType: inferContentType(title, input.chapterSlug),
    crossBookRoutes,
    depth: inferChapterDepth(input.summaryLabel),
    difficulty,
    excerpt,
    exerciseCount: Math.max(exerciseSignals, Math.max(0, detailsMatches.length - solutionCount)),
    externalLinks,
    hasCode: totalCodeBlockCount > 0,
    hasMermaid: mermaidCount > 0,
    headings,
    localLinks,
    mermaidCount,
    order: input.chapterOrder,
    partTitle: input.partTitle,
    pathSlug: input.pathSlug,
    playgroundLinks,
    readingTimeMinutes,
    rustBlockCount,
    sectionHeadings: headings.filter((heading) => heading.depth >= 2),
    solutionCount,
    sourcePath: input.sourcePath.replaceAll(path.sep, "/"),
    summaryLabel: input.summaryLabel,
    title,
    titleRaw,
    totalCodeBlockCount,
    whatYouWillLearn,
    whatYouWillPractice,
    wordCount,
  };
}

function summarizeChapter(doc: AtlasChapterDocument): AtlasChapterSummary {
  return {
    bookSlug: doc.bookSlug,
    bookTitle: doc.bookTitle,
    chapterId: doc.chapterId,
    chapterSlug: doc.chapterSlug,
    depth: doc.depth,
    difficulty: doc.difficulty,
    excerpt: doc.excerpt,
    exerciseCount: doc.exerciseCount,
    hasCode: doc.hasCode,
    hasMermaid: doc.hasMermaid,
    order: doc.order,
    partTitle: doc.partTitle,
    pathSlug: doc.pathSlug,
    playgroundLinks: doc.playgroundLinks,
    readingTimeMinutes: doc.readingTimeMinutes,
    rustBlockCount: doc.rustBlockCount,
    solutionCount: doc.solutionCount,
    sourcePath: doc.sourcePath,
    summaryLabel: doc.summaryLabel,
    title: doc.title,
    titleRaw: doc.titleRaw,
    totalCodeBlockCount: doc.totalCodeBlockCount,
    whatYouWillLearn: doc.whatYouWillLearn,
    whatYouWillPractice: doc.whatYouWillPractice,
    wordCount: doc.wordCount,
  };
}

function buildSearchItems(doc: AtlasChapterDocument): AtlasSearchItem[] {
  const route = `/books/${doc.bookSlug}/${doc.chapterSlug}`;
  const chapterItem: AtlasSearchItem = {
    anchor: null,
    bookSlug: doc.bookSlug,
    bookTitle: doc.bookTitle,
    chapterSlug: doc.chapterSlug,
    chapterTitle: doc.title,
    codeHeavy: doc.totalCodeBlockCount >= 4 || doc.rustBlockCount >= 3,
    contentType: doc.contentType,
    difficulty: doc.difficulty,
    hasMermaid: doc.hasMermaid,
    id: `${doc.chapterId}:chapter`,
    label: doc.title,
    pathSlug: doc.pathSlug,
    route,
    text: `${doc.excerpt} ${doc.whatYouWillLearn.join(" ")} ${doc.whatYouWillPractice.join(" ")}`.trim(),
  };

  const headingItems: AtlasSearchItem[] = doc.sectionHeadings.map((heading) => ({
    anchor: heading.slug,
    bookSlug: doc.bookSlug,
    bookTitle: doc.bookTitle,
    chapterSlug: doc.chapterSlug,
    chapterTitle: doc.title,
    codeHeavy: chapterItem.codeHeavy,
    contentType: heading.text.toLowerCase().includes("exercise")
      ? "exercise"
      : heading.text.toLowerCase().includes("solution")
        ? "solution"
        : "section",
    difficulty: doc.difficulty,
    hasMermaid: doc.hasMermaid,
    id: `${doc.chapterId}:${heading.slug}`,
    label: heading.text,
    pathSlug: doc.pathSlug,
    route: `${route}#${heading.slug}`,
    text: `${doc.title} ${heading.text}`,
  }));

  const specialItems: AtlasSearchItem[] = [];
  if (doc.exerciseCount > 0) {
    specialItems.push({
      anchor: null,
      bookSlug: doc.bookSlug,
      bookTitle: doc.bookTitle,
      chapterSlug: doc.chapterSlug,
      chapterTitle: doc.title,
      codeHeavy: chapterItem.codeHeavy,
      contentType: "exercise",
      difficulty: doc.difficulty,
      hasMermaid: doc.hasMermaid,
      id: `${doc.chapterId}:exercises`,
      label: `${doc.title} exercises`,
      pathSlug: doc.pathSlug,
      route,
      text: `${doc.title} ${doc.exerciseCount} exercises ${doc.solutionCount} solutions`,
    });
  }

  return [chapterItem, ...headingItems, ...specialItems];
}

function parseSummary(markdown: string): SummaryPart[] {
  const lines = markdown.split(/\r?\n/);
  const parts: SummaryPart[] = [];
  let currentPart: SummaryPart = { chapters: [], title: null };
  parts.push(currentPart);

  for (const line of lines) {
    const partMatch = line.match(/^#\s+(.*)$/);
    if (partMatch) {
      currentPart = { chapters: [], title: partMatch[1].trim() };
      parts.push(currentPart);
      continue;
    }

    const chapterMatch = line.match(/^(\s*)-\s+\[([^\]]+)\]\(([^)]+\.md)\)/);
    if (chapterMatch) {
      currentPart.chapters.push({
        depth: Math.max(0, Math.floor(chapterMatch[1].length / 4)),
        file: chapterMatch[3],
        title: chapterMatch[2].trim(),
      });
      continue;
    }

    const introMatch = line.match(/^\[([^\]]+)\]\(([^)]+\.md)\)$/);
    if (introMatch) {
      currentPart.chapters.push({ depth: 0, file: introMatch[2], title: introMatch[1].trim() });
    }
  }

  return parts.filter((part) => part.chapters.length > 0);
}

function extractHeadings(markdown: string) {
  const slugger = new GithubSlugger();
  return markdown
    .split(/\r?\n/)
    .map((line) => line.match(/^(#{1,6})\s+(.*)$/))
    .filter((match): match is RegExpMatchArray => Boolean(match))
    .map((match) => {
      const text = stripInlineMarkdown(match[2].trim());
      return {
        depth: match[1].length,
        slug: slugger.slug(text),
        text,
      };
    });
}

function extractQuotedBulletSection(markdown: string, label: string) {
  const lines = markdown.split(/\r?\n/);
  const startIndex = lines.findIndex((line) => line.includes(`> **${label}`));
  if (startIndex === -1) {
    return [];
  }

  const items: string[] = [];
  for (let index = startIndex + 1; index < lines.length; index += 1) {
    const line = lines[index];
    if (!line.startsWith(">")) break;
    const bullet = line.match(/^>\s*-\s+(.*)$/);
    if (bullet) {
      items.push(stripInlineMarkdown(bullet[1].trim()));
      continue;
    }
    if (line.trim() === ">") continue;
    if (items.length > 0 && !line.includes("**")) {
      break;
    }
  }
  return items;
}

function extractCodeLanguages(markdown: string) {
  return Array.from(
    new Set(
      Array.from(markdown.matchAll(/^```([\w-]+)?$/gm))
        .map(([, language]) => language?.toLowerCase().trim())
        .filter((language): language is string => Boolean(language)),
    ),
  );
}

function extractMarkdownLinks(markdown: string) {
  return Array.from(markdown.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)).map((match) => ({
    href: match[2],
    label: match[1],
  }));
}

function rewriteMarkdownLink(bookSlug: string, chapterSlug: string, href: string) {
  if (!href || href.startsWith("#")) {
    return href ? `/books/${bookSlug}/${chapterSlug}${href}` : null;
  }

  if (/^https?:\/\//.test(href)) {
    return href;
  }

  const normalized = href.replace(/\\/g, "/");
  if (normalized.startsWith("../async-book/")) {
    return `/books/async-book`;
  }

  const summaryCrossBookMatch = normalized.match(/^\.\.\/\.\.\/([^/]+)\/src\/(?:SUMMARY|summary)\.md$/);
  if (summaryCrossBookMatch) {
    return `/books/${summaryCrossBookMatch[1]}`;
  }

  const chapterCrossBookMatch = normalized.match(/^\.\.\/\.\.\/([^/]+)\/src\/([^#]+?)(?:\.md)?(#.*)?$/);
  if (chapterCrossBookMatch) {
    return `/books/${chapterCrossBookMatch[1]}/${chapterCrossBookMatch[2].replace(/\.md$/i, "")}${chapterCrossBookMatch[3] ?? ""}`;
  }

  const siblingBookMatch = normalized.match(/^\.\.\/([^/]+-book)\/$/);
  if (siblingBookMatch) {
    return `/books/${siblingBookMatch[1]}`;
  }

  const localChapterMatch = normalized.match(/^([^#]+?\.md)(#.*)?$/);
  if (localChapterMatch) {
    return `/books/${bookSlug}/${localChapterMatch[1].replace(/\.md$/i, "")}${localChapterMatch[2] ?? ""}`;
  }

  return normalized;
}

function stripMarkdown(markdown: string) {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/!\[[^\]]*]\([^)]+\)/g, " ")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/^>\s?/gm, "")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/[*_~]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function stripInlineMarkdown(value: string) {
  return value.replace(/`([^`]+)`/g, "$1").replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\*([^*]+)\*/g, "$1");
}

function countWords(text: string) {
  return text.split(/\s+/).filter(Boolean).length;
}

function extractExcerpt(markdown: string) {
  const lines = markdown
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .filter((line) => !line.startsWith("#"))
    .filter((line) => line !== "---")
    .filter((line) => !line.startsWith("> **What you'll"))
    .filter((line) => !line.startsWith("> "))
    .filter((line) => !line.startsWith("- "))
    .filter((line) => !line.startsWith("```"))
    .filter((line) => !line.startsWith("<details"))
    .filter((line) => !line.startsWith("<summary"));

  return stripInlineMarkdown(lines[0] ?? "").slice(0, 220);
}

function detectDifficulty(markdown: string, titleRaw: string): AtlasDifficulty {
  const lower = markdown.toLowerCase();
  if (lower.includes("**difficulty:** 🔴") || titleRaw.includes("🔴")) return "advanced";
  if (lower.includes("**difficulty:** 🟡") || titleRaw.includes("🟡")) return "intermediate";
  if (lower.includes("**difficulty:** 🟢") || titleRaw.includes("🟢")) return "beginner";
  return "unknown";
}

function inferContentType(title: string, chapterSlug: string): AtlasContentType {
  const lower = `${title} ${chapterSlug}`.toLowerCase();
  if (lower.includes("capstone")) return "capstone";
  if (lower.includes("exercise")) return "exercise";
  if (lower.includes("reference")) return "reference";
  if (lower.includes("solution")) return "solution";
  return "chapter";
}

function inferChapterDepth(summaryLabel: string) {
  const match = summaryLabel.match(/^(\d+)(?:\.(\d+))?/);
  if (!match) return 0;
  return match[2] ? 2 : 1;
}

function normalizeTitle(title: string) {
  return title
    .replace(/\s+[🟢🟡🔴]$/u, "")
    .replace(/^(\d+\.\s*)/, "")
    .trim();
}

function humanizeBookSlug(bookSlug: string) {
  return bookSlug
    .replace(/-book$/i, "")
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function extractIntroSections(markdown: string) {
  const sections = splitMarkdownByTopLevelHeading(markdown);
  const selfStudy = sections.find((section) => section.heading === "Self-Study Guide");
  const toc = sections.find((section) =>
    ["Table of Contents", "Annotated Table of Contents"].includes(section.heading),
  );
  const introExcerpt = extractExcerpt(markdown);

  return {
    introExcerpt,
    selfStudyMarkdown: selfStudy?.content.trim() || null,
    tocMarkdown: toc?.content.trim() || null,
    tocTitle: toc?.heading ?? null,
  };
}

function splitMarkdownByTopLevelHeading(markdown: string) {
  const lines = markdown.split(/\r?\n/);
  const sections: { content: string; heading: string; rawHeading: string }[] = [];
  let currentHeading = "Overview";
  let currentRawHeading = "Overview";
  let buffer: string[] = [];

  for (const line of lines) {
    const match = line.match(/^#\s+(.*)$/);
    if (match) {
      if (buffer.length > 0) {
        sections.push({
          content: buffer.join("\n").trim(),
          heading: stripInlineMarkdown(currentHeading),
          rawHeading: currentRawHeading,
        });
      }
      currentHeading = stripInlineMarkdown(match[1].trim());
      currentRawHeading = match[1].trim();
      buffer = [];
      continue;
    }
    buffer.push(line);
  }

  if (buffer.length > 0) {
    sections.push({
      content: buffer.join("\n").trim(),
      heading: stripInlineMarkdown(currentHeading),
      rawHeading: currentRawHeading,
    });
  }

  return sections;
}

async function maybeRead(filePath: string) {
  try {
    return await readFile(filePath, "utf8");
  } catch {
    return null;
  }
}

function readRepoCommit() {
  const result = spawnSync("git", ["-C", repoRoot, "rev-parse", "--short", "HEAD"], { encoding: "utf8" });
  if (result.status === 0) {
    return result.stdout.trim();
  }
  return "unknown";
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
