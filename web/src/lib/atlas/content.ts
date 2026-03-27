import { cache } from "react";
import { readFile } from "node:fs/promises";
import path from "node:path";

import corpus from "@/generated/course-manifest.json";
import chapterManifest from "@/generated/chapter-manifest.json";
import routeMap from "@/generated/route-map.json";
import searchIndex from "@/generated/search-index.json";

import type {
  AtlasBookManifest,
  AtlasChapterDocument,
  AtlasChapterSummary,
  AtlasCorpus,
  AtlasRouteMap,
  AtlasSearchItem,
} from "@/lib/atlas/types";

const typedCorpus = corpus as AtlasCorpus;
const typedBooks = typedCorpus.books as AtlasBookManifest[];
const typedChapters = chapterManifest as AtlasChapterSummary[];

export function getCorpus() {
  return typedCorpus;
}

export function getBooks() {
  return typedBooks;
}

export function getBookBySlug(bookSlug: string) {
  return typedBooks.find((book) => book.slug === bookSlug) ?? null;
}

export function getChapterSummariesForBook(bookSlug: string) {
  return typedChapters.filter((chapter) => chapter.bookSlug === bookSlug);
}

export function getChapterSummary(bookSlug: string, chapterSlug: string) {
  return typedChapters.find(
    (chapter) => chapter.bookSlug === bookSlug && chapter.chapterSlug === chapterSlug,
  ) ?? null;
}

export const getChapterDocument = cache(async (bookSlug: string, chapterSlug: string) => {
  const filePath = path.join(process.cwd(), "src/generated/chapters", `${bookSlug}__${chapterSlug}.json`);
  const raw = await readFile(filePath, "utf8");
  return JSON.parse(raw) as AtlasChapterDocument;
});

export function getBookPathSlug(bookSlug: string) {
  return getBookBySlug(bookSlug)?.pathSlug ?? null;
}

export function getBooksForPath(pathSlug: string) {
  return typedBooks.filter((book) => book.pathSlug === pathSlug);
}

export function getAllPathSlugs() {
  return typedBooks.map((book) => book.pathSlug);
}

export function getPathDescriptor(pathSlug: string) {
  const book = typedBooks.find((entry) => entry.pathSlug === pathSlug);
  if (!book) return null;
  return {
    accent: book.accent,
    description: book.pathDescription,
    label: book.pathLabel,
    pathSlug: book.pathSlug,
    tagline: book.pathTagline,
  };
}

export function getPreviousAndNextChapters(bookSlug: string, chapterSlug: string) {
  const chapters = getChapterSummariesForBook(bookSlug);
  const index = chapters.findIndex((chapter) => chapter.chapterSlug === chapterSlug);
  if (index === -1) {
    return { next: null, previous: null };
  }
  return {
    next: chapters[index + 1] ?? null,
    previous: chapters[index - 1] ?? null,
  };
}

export function getCompanionBooks(book: AtlasBookManifest) {
  return book.companionBookSlugs
    .map((slug) => getBookBySlug(slug))
    .filter((entry): entry is AtlasBookManifest => Boolean(entry));
}

export function getRouteMap() {
  return routeMap as AtlasRouteMap;
}

export function getSearchIndex() {
  return searchIndex as AtlasSearchItem[];
}

export function getBookDashboardHighlights(book: AtlasBookManifest) {
  const chapters = getChapterSummariesForBook(book.slug);
  const featured = chapters
    .filter((chapter) => chapter.hasMermaid || chapter.exerciseCount > 0 || chapter.rustBlockCount > 0)
    .slice(0, 6);

  return {
    featured,
    totalExercises: chapters.reduce((count, chapter) => count + chapter.exerciseCount, 0),
    totalSolutions: chapters.reduce((count, chapter) => count + chapter.solutionCount, 0),
  };
}
