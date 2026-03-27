"use client";

import { Children, isValidElement, useMemo, useState, type ReactElement, type ReactNode } from "react";
import { CheckCircle2, ChevronDown } from "lucide-react";

import { useAtlas } from "@/components/atlas/atlas-provider";

export function DetailsBlock({
  children,
  detailsId,
}: {
  children: ReactNode;
  detailsId: string;
}) {
  const { state, toggleExerciseSolved } = useAtlas();
  const [open, setOpen] = useState(false);
  const nodes = Children.toArray(children);
  const summaryNode = nodes.find(
    (node) => isValidElement(node) && typeof node.type === "string" && node.type === "summary",
  );
  const bodyNodes = nodes.filter((node) => node !== summaryNode);
  const summaryText = useMemo(() => {
    if (!isValidElement(summaryNode)) return "Details";
    const element = summaryNode as ReactElement<{ children?: ReactNode }>;
    return Children.toArray(element.props.children).join("").replace(/\s+/g, " ").trim();
  }, [summaryNode]);
  const isExercise = /exercise|challenge|solution/i.test(summaryText);
  const solved = state.solvedExercises.includes(detailsId);

  return (
    <details
      open={open}
      onToggle={(event) => setOpen((event.currentTarget as HTMLDetailsElement).open)}
      className="atlas-details not-prose my-6 rounded-[1.4rem] border border-[color:var(--atlas-border)] bg-[color:var(--atlas-panel)]"
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[color:var(--atlas-muted)]">
            {isExercise ? "Exercise" : "Detail"}
          </p>
          <p className="mt-1 font-medium text-[color:var(--atlas-ink)]">{summaryText || "Expand"}</p>
        </div>
        <div className="flex items-center gap-2">
          {isExercise && (
            <button
              type="button"
              onClick={(event) => {
                event.preventDefault();
                toggleExerciseSolved(detailsId);
              }}
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs uppercase tracking-[0.18em] ${
                solved
                  ? "border-[color:var(--atlas-accent)] bg-[color:var(--atlas-accent)] text-[color:var(--atlas-night)]"
                  : "border-[color:var(--atlas-border-strong)] text-[color:var(--atlas-muted)]"
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {solved ? "Solved" : "Mark solved"}
            </button>
          )}
          <ChevronDown className={`h-4 w-4 text-[color:var(--atlas-muted)] transition ${open ? "rotate-180" : ""}`} />
        </div>
      </summary>
      <div className="border-t border-[color:var(--atlas-border)] px-4 py-5 text-sm leading-7 text-[color:var(--atlas-muted)]">
        {bodyNodes}
      </div>
    </details>
  );
}
