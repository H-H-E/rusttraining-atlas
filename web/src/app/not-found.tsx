import { Compass, Home, LibraryBig } from "lucide-react";

import { AtlasLink } from "@/components/ui/atlas-link";

export default function NotFound() {
  return (
    <div className="atlas-shell-stack">
      <section className="mx-auto max-w-4xl rounded-[2rem] border border-[color:var(--atlas-border-strong)] bg-[color:var(--atlas-surface)] px-6 py-10 text-center shadow-[0_24px_80px_rgba(26,30,35,0.06)] sm:px-10">
        <p className="atlas-kicker justify-center">Page not found</p>
        <h1 className="mt-4 font-[family:var(--font-display)] text-5xl leading-none tracking-[-0.04em] text-[color:var(--atlas-ink)] sm:text-6xl">
          The atlas doesn&apos;t have a route for that stop.
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[color:var(--atlas-muted)]">
          Try returning to the homepage, opening the workspace, or choosing a learning path from the books we indexed from
          the upstream RustTraining repo.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <AtlasLink href="/" prefetch className="atlas-primary-button">
            <Home className="h-4 w-4" />
            Home
          </AtlasLink>
          <AtlasLink href="/workspace" className="atlas-secondary-button">
            <LibraryBig className="h-4 w-4" />
            Workspace
          </AtlasLink>
          <AtlasLink href="/paths/c-cpp" className="atlas-secondary-button">
            <Compass className="h-4 w-4" />
            Pick a path
          </AtlasLink>
        </div>
      </section>
    </div>
  );
}
