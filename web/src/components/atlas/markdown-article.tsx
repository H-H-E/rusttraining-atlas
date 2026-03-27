import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import type { Components } from "react-markdown";

import { DetailsBlock } from "@/components/atlas/details-block";
import { CodeBlock } from "@/components/atlas/code-block";
import { MermaidDiagram } from "@/components/atlas/mermaid-diagram";
import { AtlasLink } from "@/components/ui/atlas-link";
import { isExternalHref, rewriteAtlasHref } from "@/lib/atlas/links";

export function MarkdownArticle({
  bookSlug,
  chapterSlug,
  chapterId,
  compact = false,
  content,
  preferredPlaygroundUrl,
}: {
  bookSlug: string;
  chapterId: string;
  chapterSlug: string;
  compact?: boolean;
  content: string;
  preferredPlaygroundUrl?: string;
}) {
  let codeIndex = 0;
  let detailsIndex = 0;

  const components: Components = {
    a({ children, href = "" }) {
      const rewritten = rewriteAtlasHref(bookSlug, chapterSlug, href) ?? href;
      if (isExternalHref(rewritten)) {
        return (
          <a href={rewritten} target="_blank" rel="noreferrer" className="atlas-inline-link">
            {children}
          </a>
        );
      }

      return (
        <AtlasLink href={rewritten} className="atlas-inline-link">
          {children}
        </AtlasLink>
      );
    },
    code({ children, className }) {
      const language = className?.replace("language-", "") ?? "";
      if (!language) {
        return <code className="rounded bg-[color:var(--atlas-panel)] px-1.5 py-0.5 text-[0.92em]">{children}</code>;
      }

      const source = String(children).replace(/\n$/, "");
      if (language === "mermaid") {
        return <MermaidDiagram chart={source} />;
      }

      const blockId = `${chapterId}:code:${codeIndex++}`;
      return (
        <CodeBlock
          blockId={blockId}
          chapterId={chapterId}
          chapterRoute={`/books/${bookSlug}/${chapterSlug}`}
          code={source}
          language={language}
          preferredPlaygroundUrl={preferredPlaygroundUrl}
        />
      );
    },
    details({ children }) {
      const detailsId = `${chapterId}:details:${detailsIndex++}`;
      return <DetailsBlock detailsId={detailsId}>{children}</DetailsBlock>;
    },
    h1({ children, id }) {
      return <Heading anchorId={String(id)} className="atlas-h1">{children}</Heading>;
    },
    h2({ children, id }) {
      return <Heading anchorId={String(id)} className="atlas-h2">{children}</Heading>;
    },
    h3({ children, id }) {
      return <Heading anchorId={String(id)} className="atlas-h3">{children}</Heading>;
    },
    h4({ children, id }) {
      return <Heading anchorId={String(id)} className="atlas-h4">{children}</Heading>;
    },
    pre({ children }) {
      return <>{children}</>;
    },
    table({ children }) {
      return <div className="overflow-x-auto">{children}</div>;
    },
  };

  return (
    <div className={compact ? "atlas-prose atlas-prose-compact" : "atlas-prose"}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw, rehypeSlug]} components={components}>
        {content}
      </ReactMarkdown>
    </div>
  );
}

function Heading({
  anchorId,
  children,
  className,
}: {
  anchorId: string;
  children: React.ReactNode;
  className: string;
}) {
  return (
    <a id={anchorId} href={`#${anchorId}`} className={`${className} group scroll-mt-28`}>
      <span>{children}</span>
      <span className="atlas-anchor">#</span>
    </a>
  );
}
