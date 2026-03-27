"use client";

import {
  createContext,
  startTransition,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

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
import {
  buildBackupFile,
  defaultLearningState,
  mergeLearningStates,
  parseBackupFile,
  readLearningStateFromIndexedDb,
  readLocalSnapshot,
  writeLearningStateToIndexedDb,
  writeLocalSnapshot,
} from "@/lib/atlas/storage";

type AtlasContextValue = {
  exportBackup: () => BackupFile;
  importBackupMerge: (backup: BackupFile) => void;
  importBackupReplace: (backup: BackupFile) => void;
  initialized: boolean;
  rememberSearch: (query: string) => void;
  repoCommit: string;
  saveBookmark: (bookmark: StoredBookmark) => void;
  saveLastVisited: (visited: StoredVisited) => void;
  saveNote: (note: StoredNote) => void;
  saveProgress: (progress: StoredProgress) => void;
  saveSnippetDraft: (draft: StoredSnippetDraft) => void;
  setPreferences: (preferences: Partial<AtlasPreferences>) => void;
  state: LearningState;
  toggleExerciseSolved: (exerciseId: string) => void;
  toggleBookmark: (bookmark: StoredBookmark) => void;
};

const AtlasContext = createContext<AtlasContextValue | null>(null);

export function AtlasProvider({
  children,
  repoCommit,
}: {
  children: ReactNode;
  repoCommit: string;
}) {
  const [initialized, setInitialized] = useState(false);
  const [state, setState] = useState<LearningState>(defaultLearningState);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const local = readLocalSnapshot();
      const indexed = await readLearningStateFromIndexedDb();
      if (cancelled) return;

      const merged = mergeLearningStates(indexed, local);
      setState(merged);
      setInitialized(true);
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!initialized) return;
    writeLocalSnapshot(state);
    void writeLearningStateToIndexedDb(state);
  }, [initialized, state]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    root.classList.remove("atlas-light", "atlas-night");
    root.classList.add(state.preferences.preferredTheme);
    root.classList.toggle("atlas-reduced-motion", state.preferences.motionReduced);
  }, [state.preferences.motionReduced, state.preferences.preferredTheme]);

  const value = useMemo<AtlasContextValue>(() => {
    return {
      exportBackup() {
        return buildBackupFile(state, repoCommit);
      },
      importBackupMerge(backup) {
        startTransition(() => {
          setState((current) => mergeLearningStates(current, backup.learningState));
        });
      },
      importBackupReplace(backup) {
        startTransition(() => {
          setState(backup.learningState);
        });
      },
      initialized,
      rememberSearch(query) {
        if (!query.trim()) return;
        setState((current) => ({
          ...current,
          recentSearches: Array.from(new Set([query.trim(), ...current.recentSearches])).slice(0, 10),
        }));
      },
      repoCommit,
      saveBookmark(bookmark) {
        setState((current) => ({
          ...current,
          bookmarks: dedupeBookmarks([...current.bookmarks, bookmark]),
        }));
      },
      saveLastVisited(visited) {
        setState((current) => ({
          ...current,
          lastVisited: visited,
        }));
      },
      saveNote(note) {
        setState((current) => ({
          ...current,
          notes: {
            ...current.notes,
            [note.chapterId]: note,
          },
        }));
      },
      saveProgress(progress) {
        setState((current) => ({
          ...current,
          chapterProgress: {
            ...current.chapterProgress,
            [progress.chapterId]: progress,
          },
        }));
      },
      saveSnippetDraft(draft) {
        setState((current) => ({
          ...current,
          snippetDrafts: {
            ...current.snippetDrafts,
            [draft.codeBlockId]: draft,
          },
        }));
      },
      setPreferences(preferences) {
        setState((current) => ({
          ...current,
          preferences: {
            ...current.preferences,
            ...preferences,
          },
        }));
      },
      state,
      toggleBookmark(bookmark) {
        setState((current) => {
          const exists = current.bookmarks.some((entry) => entry.route === bookmark.route);
          if (exists) {
            return {
              ...current,
              bookmarks: current.bookmarks.filter((entry) => entry.route !== bookmark.route),
            };
          }
          return {
            ...current,
            bookmarks: dedupeBookmarks([...current.bookmarks, bookmark]),
          };
        });
      },
      toggleExerciseSolved(exerciseId) {
        setState((current) => {
          const exists = current.solvedExercises.includes(exerciseId);
          return {
            ...current,
            solvedExercises: exists
              ? current.solvedExercises.filter((entry) => entry !== exerciseId)
              : [...current.solvedExercises, exerciseId],
          };
        });
      },
    };
  }, [initialized, repoCommit, state]);

  return <AtlasContext.Provider value={value}>{children}</AtlasContext.Provider>;
}

export function useAtlas() {
  const context = useContext(AtlasContext);
  if (!context) {
    throw new Error("useAtlas must be used inside AtlasProvider");
  }
  return context;
}

export function useParsedBackup(raw: string) {
  return parseBackupFile(raw);
}

function dedupeBookmarks(bookmarks: StoredBookmark[]) {
  const map = new Map<string, StoredBookmark>();
  for (const bookmark of bookmarks) {
    map.set(bookmark.route, bookmark);
  }
  return Array.from(map.values()).sort((left, right) => right.createdAt.localeCompare(left.createdAt));
}
