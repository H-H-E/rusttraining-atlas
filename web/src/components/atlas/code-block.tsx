"use client";

import dynamic from "next/dynamic";
import { Copy, Pencil, RotateCcw, SquareArrowOutUpRight } from "lucide-react";
import { useMemo, useState } from "react";
import { oneDark } from "@codemirror/theme-one-dark";
import { rust } from "@codemirror/lang-rust";

import { useAtlas } from "@/components/atlas/atlas-provider";

const CodeMirror = dynamic(() => import("@uiw/react-codemirror"), { ssr: false });

export function CodeBlock({
  blockId,
  chapterId,
  chapterRoute,
  code,
  language,
  preferredPlaygroundUrl,
}: {
  blockId: string;
  chapterId: string;
  chapterRoute: string;
  code: string;
  language: string;
  preferredPlaygroundUrl?: string;
}) {
  const { saveSnippetDraft, state } = useAtlas();
  const [editing, setEditing] = useState(false);
  const storedDraft = state.snippetDrafts[blockId];
  const currentCode = storedDraft?.code ?? code;
  const isRust = language === "rust";
  const playgroundUrl = useMemo(() => {
    if (preferredPlaygroundUrl) return preferredPlaygroundUrl;
    const encoded = encodeURIComponent(currentCode);
    return `https://play.rust-lang.org/?version=stable&mode=debug&edition=2021&code=${encoded}`;
  }, [currentCode, preferredPlaygroundUrl]);

  function copyToClipboard() {
    void navigator.clipboard.writeText(currentCode);
  }

  function resetDraft() {
    saveSnippetDraft({
      chapterId,
      code,
      codeBlockId: blockId,
      language,
      route: chapterRoute,
      updatedAt: new Date().toISOString(),
    });
  }

  return (
    <div className="atlas-code-block not-prose my-8 overflow-hidden rounded-[1.5rem] border border-[color:var(--atlas-border-strong)] bg-[color:var(--atlas-night)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3 text-xs uppercase tracking-[0.18em] text-white/70">
        <span>{language}</span>
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <button type="button" onClick={copyToClipboard} className="atlas-code-button">
            <Copy className="h-3.5 w-3.5" />
            Copy
          </button>
          {isRust && (
            <>
              <button type="button" onClick={() => setEditing((value) => !value)} className="atlas-code-button">
                <Pencil className="h-3.5 w-3.5" />
                {editing ? "Preview" : "Edit"}
              </button>
              <button type="button" onClick={resetDraft} className="atlas-code-button">
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
              <a href={playgroundUrl} target="_blank" rel="noreferrer" className="atlas-code-button">
                <SquareArrowOutUpRight className="h-3.5 w-3.5" />
                Playground
              </a>
            </>
          )}
        </div>
      </div>

      {editing && isRust ? (
        <div className="overflow-hidden">
          <CodeMirror
            value={currentCode}
            minHeight="220px"
            theme={oneDark}
            extensions={[rust()]}
            onChange={(nextValue) => {
              saveSnippetDraft({
                chapterId,
                code: nextValue,
                codeBlockId: blockId,
                language,
                route: chapterRoute,
                updatedAt: new Date().toISOString(),
              });
            }}
          />
        </div>
      ) : (
        <pre className="overflow-auto px-4 py-5 text-sm leading-7 text-white/92">
          <code>{currentCode}</code>
        </pre>
      )}
    </div>
  );
}
