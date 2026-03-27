"use client";

import { Search, Sparkles } from "lucide-react";
import { useState } from "react";

import { AtlasLink } from "@/components/ui/atlas-link";
import { SearchOverlay } from "@/components/atlas/search-overlay";

export function AtlasHeader() {
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[color:var(--atlas-border)] bg-[color:var(--atlas-surface)]/88 backdrop-blur">
        <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <AtlasLink href="/" native className="group flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[color:var(--atlas-border-strong)] bg-[color:var(--atlas-ink)] text-[color:var(--atlas-surface)]">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <p className="font-[family:var(--font-display)] text-lg leading-none tracking-[0.08em] text-[color:var(--atlas-ink)]">
                RustTraining Atlas
              </p>
              <p className="text-xs uppercase tracking-[0.18em] text-[color:var(--atlas-muted)]">
                Editorial learning shell
              </p>
            </div>
          </AtlasLink>

          <nav className="hidden items-center gap-5 text-sm text-[color:var(--atlas-muted)] md:flex">
            <AtlasLink href="/workspace" native className="transition hover:text-[color:var(--atlas-ink)]">
              Workspace
            </AtlasLink>
            <AtlasLink href="/paths/c-cpp" native className="transition hover:text-[color:var(--atlas-ink)]">
              Bridges
            </AtlasLink>
            <AtlasLink href="/paths/async" native className="transition hover:text-[color:var(--atlas-ink)]">
              Deep dives
            </AtlasLink>
            <AtlasLink href="/paths/engineering" native className="transition hover:text-[color:var(--atlas-ink)]">
              Practices
            </AtlasLink>
          </nav>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="inline-flex items-center gap-2 rounded-full border border-[color:var(--atlas-border-strong)] bg-[color:var(--atlas-panel)] px-4 py-2 text-sm text-[color:var(--atlas-ink)] transition hover:-translate-y-px"
          >
            <Search className="h-4 w-4" />
            <span>Search Atlas</span>
          </button>
        </div>
      </header>

      <SearchOverlay open={searchOpen} onOpenChange={setSearchOpen} />
    </>
  );
}
