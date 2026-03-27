import type { Metadata } from "next";

import { WorkspaceDashboard } from "@/components/atlas/workspace-dashboard";
import { getBooks } from "@/lib/atlas/content";

export const metadata: Metadata = {
  title: "Workspace",
  description: "Local-first learning dashboard with progress, notes, bookmarks, snippet drafts, and backup tools.",
};

export default function WorkspacePage() {
  return (
    <div className="atlas-shell-stack">
      <WorkspaceDashboard books={getBooks()} />
    </div>
  );
}
