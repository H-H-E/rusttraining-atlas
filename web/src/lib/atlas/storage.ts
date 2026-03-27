import { openDB } from "idb";
import { z } from "zod";

import type {
  AtlasPreferences,
  BackupFile,
  LearningState,
  StoredBookmark,
  StoredNote,
  StoredProgress,
  StoredSnippetDraft,
  StoredVisited,
} from "@/lib/atlas/types";

const DB_NAME = "rusttraining-atlas";
const STORE_NAME = "learning";
const LOCAL_STORAGE_KEY = "rusttraining-atlas-local";
const CURRENT_VERSION = 1;

const preferencesSchema = z.object({
  motionReduced: z.boolean(),
  preferredPath: z.string().nullable(),
  preferredTheme: z.enum(["atlas-light", "atlas-night"]),
});

const bookmarkSchema = z.object({
  chapterId: z.string(),
  createdAt: z.string(),
  label: z.string(),
  route: z.string(),
});

const noteSchema = z.object({
  chapterId: z.string(),
  route: z.string(),
  text: z.string(),
  updatedAt: z.string(),
});

const snippetSchema = z.object({
  chapterId: z.string(),
  code: z.string(),
  codeBlockId: z.string(),
  language: z.string(),
  route: z.string(),
  updatedAt: z.string(),
});

const progressSchema = z.object({
  chapterId: z.string(),
  currentHeading: z.string().nullable(),
  lastReadAt: z.string(),
  percent: z.number(),
  route: z.string(),
});

const visitedSchema = z.object({
  anchor: z.string().nullable(),
  bookSlug: z.string(),
  bookTitle: z.string(),
  chapterId: z.string(),
  chapterTitle: z.string(),
  route: z.string(),
  visitedAt: z.string(),
});

export const learningStateSchema: z.ZodType<LearningState> = z.object({
  bookmarks: z.array(bookmarkSchema),
  chapterProgress: z.record(z.string(), progressSchema),
  lastVisited: visitedSchema.nullable(),
  notes: z.record(z.string(), noteSchema),
  preferences: preferencesSchema,
  recentSearches: z.array(z.string()),
  snippetDrafts: z.record(z.string(), snippetSchema),
  solvedExercises: z.array(z.string()),
  version: z.number(),
});

export const backupFileSchema: z.ZodType<BackupFile> = z.object({
  exportedAt: z.string(),
  learningState: learningStateSchema,
  repoCommit: z.string(),
  schemaVersion: z.number(),
});

export const defaultPreferences: AtlasPreferences = {
  motionReduced: false,
  preferredPath: null,
  preferredTheme: "atlas-light",
};

export const defaultLearningState: LearningState = {
  bookmarks: [],
  chapterProgress: {},
  lastVisited: null,
  notes: {},
  preferences: defaultPreferences,
  recentSearches: [],
  snippetDrafts: {},
  solvedExercises: [],
  version: CURRENT_VERSION,
};

async function getDb() {
  return openDB(DB_NAME, 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    },
  });
}

export async function readLearningStateFromIndexedDb() {
  const db = await getDb();
  const value = await db.get(STORE_NAME, "learning-state");
  if (!value) {
    return defaultLearningState;
  }
  const parsed = learningStateSchema.safeParse(value);
  return parsed.success ? parsed.data : defaultLearningState;
}

export async function writeLearningStateToIndexedDb(state: LearningState) {
  const db = await getDb();
  await db.put(STORE_NAME, state, "learning-state");
}

export function readLocalSnapshot() {
  if (typeof window === "undefined") {
    return defaultLearningState;
  }

  const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
  if (!raw) {
    return defaultLearningState;
  }

  try {
    const parsed = learningStateSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : defaultLearningState;
  } catch {
    return defaultLearningState;
  }
}

export function writeLocalSnapshot(state: LearningState) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
}

export function mergeLearningStates(current: LearningState, incoming: LearningState): LearningState {
  const bookmarks = dedupeByRoute([...current.bookmarks, ...incoming.bookmarks]);
  const solvedExercises = Array.from(new Set([...current.solvedExercises, ...incoming.solvedExercises]));
  const recentSearches = Array.from(new Set([...incoming.recentSearches, ...current.recentSearches])).slice(0, 10);

  return {
    ...current,
    bookmarks,
    chapterProgress: { ...current.chapterProgress, ...incoming.chapterProgress },
    lastVisited: incoming.lastVisited ?? current.lastVisited,
    notes: { ...current.notes, ...incoming.notes },
    preferences: { ...current.preferences, ...incoming.preferences },
    recentSearches,
    snippetDrafts: { ...current.snippetDrafts, ...incoming.snippetDrafts },
    solvedExercises,
    version: Math.max(current.version, incoming.version),
  };
}

export function buildBackupFile(state: LearningState, repoCommit: string): BackupFile {
  return {
    exportedAt: new Date().toISOString(),
    learningState: state,
    repoCommit,
    schemaVersion: CURRENT_VERSION,
  };
}

export function parseBackupFile(raw: string) {
  const parsed = backupFileSchema.safeParse(JSON.parse(raw));
  if (!parsed.success) {
    return { error: parsed.error.flatten(), success: false as const };
  }
  return { data: parsed.data, success: true as const };
}

function dedupeByRoute(bookmarks: StoredBookmark[]) {
  const byRoute = new Map<string, StoredBookmark>();
  for (const bookmark of bookmarks) {
    byRoute.set(bookmark.route, bookmark);
  }
  return Array.from(byRoute.values()).sort((left, right) => right.createdAt.localeCompare(left.createdAt));
}

export type AtlasSnapshot = {
  bookmarks: StoredBookmark[];
  lastVisited: StoredVisited | null;
  notes: Record<string, StoredNote>;
  progress: Record<string, StoredProgress>;
  snippets: Record<string, StoredSnippetDraft>;
};
