export function isExternalHref(href: string) {
  return /^https?:\/\//.test(href);
}

export function rewriteAtlasHref(bookSlug: string, chapterSlug: string, href: string) {
  if (!href) return null;
  if (href.startsWith("#")) {
    return `/books/${bookSlug}/${chapterSlug}${href}`;
  }
  if (isExternalHref(href)) {
    return href;
  }

  const normalized = href.replace(/\\/g, "/");
  if (normalized.startsWith("../async-book/")) {
    return "/books/async-book";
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
