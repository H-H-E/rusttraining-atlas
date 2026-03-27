import test from "node:test";
import assert from "node:assert/strict";

import { buildBackupFile, defaultLearningState, mergeLearningStates } from "./storage";

test("mergeLearningStates keeps local state and incoming additions", () => {
  const current = {
    ...defaultLearningState,
    bookmarks: [
      {
        chapterId: "a",
        createdAt: "2026-03-27T00:00:00.000Z",
        label: "Chapter A",
        route: "/books/a/intro",
      },
    ],
  };

  const incoming = {
    ...defaultLearningState,
    bookmarks: [
      {
        chapterId: "b",
        createdAt: "2026-03-27T01:00:00.000Z",
        label: "Chapter B",
        route: "/books/b/intro",
      },
    ],
    recentSearches: ["borrow checker"],
  };

  const merged = mergeLearningStates(current, incoming);

  assert.equal(merged.bookmarks.length, 2);
  assert.deepEqual(merged.recentSearches, ["borrow checker"]);
});

test("buildBackupFile preserves repo commit and schema version", () => {
  const backup = buildBackupFile(defaultLearningState, "68bad3f");

  assert.equal(backup.repoCommit, "68bad3f");
  assert.equal(backup.schemaVersion, 1);
});
