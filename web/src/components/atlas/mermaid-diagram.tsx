"use client";

import mermaid from "mermaid";
import { useEffect, useId, useState } from "react";

export function MermaidDiagram({ chart }: { chart: string }) {
  const id = useId().replace(/:/g, "");
  const [svg, setSvg] = useState<string>("");

  useEffect(() => {
    let cancelled = false;

    mermaid.initialize({
      startOnLoad: false,
      theme: "base",
      themeVariables: {
        background: "#f8f4ea",
        fontFamily: "var(--font-sans)",
        lineColor: "#20212b",
        mainBkg: "#fbf8ef",
        primaryBorderColor: "#20212b",
        primaryColor: "#f5d36d",
        primaryTextColor: "#20212b",
        secondaryBorderColor: "#9c6f34",
        secondaryColor: "#f0e5c8",
        tertiaryBorderColor: "#3761d3",
        tertiaryColor: "#e8ecff",
      },
    });

    mermaid
      .render(`mermaid-${id}`, chart)
      .then((result) => {
        if (!cancelled) {
          setSvg(result.svg);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setSvg("");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [chart, id]);

  return (
    <figure className="atlas-mermaid">
      {svg ? (
        <div dangerouslySetInnerHTML={{ __html: svg }} />
      ) : (
        <pre className="overflow-auto rounded-[1.25rem] border border-[color:var(--atlas-border)] bg-[color:var(--atlas-night)] p-4 text-sm text-[color:var(--atlas-surface)]">
          {chart}
        </pre>
      )}
    </figure>
  );
}
