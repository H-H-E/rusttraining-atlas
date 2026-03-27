export type AtlasDifficulty = "beginner" | "intermediate" | "advanced" | "unknown";

export type AtlasContentType =
  | "chapter"
  | "section"
  | "exercise"
  | "solution"
  | "reference"
  | "capstone";

export type AtlasHeading = {
  depth: number;
  slug: string;
  text: string;
};

export type AtlasChapterSummary = {
  bookSlug: string;
  bookTitle: string;
  chapterId: string;
  chapterSlug: string;
  depth: number;
  difficulty: AtlasDifficulty;
  excerpt: string;
  exerciseCount: number;
  hasCode: boolean;
  hasMermaid: boolean;
  order: number;
  partTitle: string | null;
  pathSlug: string;
  playgroundLinks: string[];
  readingTimeMinutes: number;
  rustBlockCount: number;
  solutionCount: number;
  sourcePath: string;
  summaryLabel: string;
  title: string;
  titleRaw: string;
  totalCodeBlockCount: number;
  whatYouWillLearn: string[];
  whatYouWillPractice: string[];
  wordCount: number;
};

export type AtlasBookManifest = {
  accent: string;
  category: string;
  chapterCount: number;
  codeHeavyChapterCount: number;
  companionBookSlugs: string[];
  description: string;
  difficultyCounts: Record<AtlasDifficulty, number>;
  introDashboard: {
    introductionPath: string | null;
    introExcerpt: string;
    selfStudyMarkdown: string | null;
    tocMarkdown: string | null;
    tocTitle: string | null;
  };
  mermaidChapterCount: number;
  pathDescription: string;
  pathLabel: string;
  pathSlug: string;
  pathTagline: string;
  slug: string;
  summaryParts: {
    chapters: AtlasChapterSummary[];
    title: string | null;
  }[];
  title: string;
  totalReadingMinutes: number;
  wordCount: number;
};

export type AtlasChapterDocument = AtlasChapterSummary & {
  codeLanguages: string[];
  content: string;
  contentPlain: string;
  contentType: AtlasContentType;
  crossBookRoutes: string[];
  externalLinks: string[];
  headings: AtlasHeading[];
  localLinks: string[];
  mermaidCount: number;
  sectionHeadings: AtlasHeading[];
};

export type AtlasRouteMap = Record<string, string>;

export type AtlasSearchItem = {
  anchor: string | null;
  bookSlug: string;
  bookTitle: string;
  chapterSlug: string;
  chapterTitle: string;
  codeHeavy: boolean;
  contentType: AtlasContentType;
  difficulty: AtlasDifficulty;
  hasMermaid: boolean;
  id: string;
  label: string;
  pathSlug: string;
  route: string;
  text: string;
};

export type AtlasCorpus = {
  books: AtlasBookManifest[];
  chapters: AtlasChapterSummary[];
  repoCommit: string;
};

export type StoredBookmark = {
  chapterId: string;
  createdAt: string;
  label: string;
  route: string;
};

export type StoredNote = {
  chapterId: string;
  route: string;
  text: string;
  updatedAt: string;
};

export type StoredSnippetDraft = {
  chapterId: string;
  code: string;
  codeBlockId: string;
  language: string;
  route: string;
  updatedAt: string;
};

export type StoredProgress = {
  chapterId: string;
  currentHeading: string | null;
  lastReadAt: string;
  percent: number;
  route: string;
};

export type StoredVisited = {
  anchor: string | null;
  bookSlug: string;
  bookTitle: string;
  chapterId: string;
  chapterTitle: string;
  route: string;
  visitedAt: string;
};

export type AtlasPreferences = {
  motionReduced: boolean;
  preferredPath: string | null;
  preferredTheme: "atlas-light" | "atlas-night";
};

export type LearningState = {
  bookmarks: StoredBookmark[];
  chapterProgress: Record<string, StoredProgress>;
  lastVisited: StoredVisited | null;
  notes: Record<string, StoredNote>;
  preferences: AtlasPreferences;
  recentSearches: string[];
  snippetDrafts: Record<string, StoredSnippetDraft>;
  solvedExercises: string[];
  version: number;
};

export type BackupFile = {
  exportedAt: string;
  learningState: LearningState;
  repoCommit: string;
  schemaVersion: number;
};
