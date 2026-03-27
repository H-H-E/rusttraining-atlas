import test from "node:test";
import assert from "node:assert/strict";

import {
  getAllPathSlugs,
  getBookBySlug,
  getBooks,
  getChapterDocument,
  getChapterSummary,
  getCorpus,
  getRouteMap,
} from "./content";

test("atlas corpus exposes the expected books and paths", () => {
  const corpus = getCorpus();
  const books = getBooks();

  assert.equal(corpus.books.length, 7);
  assert.equal(books.length, 7);
  assert.deepEqual(new Set(getAllPathSlugs()), new Set(["c-cpp", "csharp", "python", "async", "patterns", "correctness", "engineering"]));
});

test("book and chapter lookups resolve dashboard routes", () => {
  const book = getBookBySlug("c-cpp-book");
  const chapter = getChapterSummary("c-cpp-book", "ch00-introduction");
  const routeMap = getRouteMap();

  assert.ok(book);
  assert.ok(chapter);
  assert.equal(book?.pathSlug, "c-cpp");
  assert.equal(routeMap["c-cpp-book/src/ch00-introduction.md"], "/books/c-cpp-book/ch00-introduction");
});

test("chapter documents are readable from generated content", async () => {
  const chapter = await getChapterDocument("c-cpp-book", "ch00-introduction");

  assert.equal(chapter.bookSlug, "c-cpp-book");
  assert.equal(chapter.chapterSlug, "ch00-introduction");
  assert.match(chapter.content, /self-study/i);
});
