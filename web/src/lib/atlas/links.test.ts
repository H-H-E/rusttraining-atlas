import test from "node:test";
import assert from "node:assert/strict";

import { rewriteAtlasHref } from "./links";

test("rewrites local markdown links into chapter routes", () => {
  assert.equal(
    rewriteAtlasHref("c-cpp-book", "ch01-introduction", "ch02-variables.md#ownership"),
    "/books/c-cpp-book/ch02-variables#ownership",
  );
});

test("rewrites summary and cross-book links into atlas routes", () => {
  assert.equal(
    rewriteAtlasHref("c-cpp-book", "ch01-introduction", "../../async-book/src/SUMMARY.md"),
    "/books/async-book",
  );
  assert.equal(
    rewriteAtlasHref("c-cpp-book", "ch01-introduction", "../../async-book/src/ch01-introduction.md#what-is-async"),
    "/books/async-book/ch01-introduction#what-is-async",
  );
});

test("preserves in-page anchors on the active chapter", () => {
  assert.equal(
    rewriteAtlasHref("c-cpp-book", "ch01-introduction", "#ownership"),
    "/books/c-cpp-book/ch01-introduction#ownership",
  );
});
