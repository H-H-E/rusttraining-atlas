import Link, { type LinkProps } from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

type AtlasLinkProps = LinkProps &
  Omit<ComponentPropsWithoutRef<"a">, keyof LinkProps> & {
    children: ReactNode;
    native?: boolean;
    prefetch?: boolean;
  };

export function AtlasLink({ children, native = false, prefetch = false, href, ...props }: AtlasLinkProps) {
  if (native) {
    return (
      <a href={typeof href === "string" ? href : href.toString()} {...props}>
        {children}
      </a>
    );
  }

  return (
    <Link href={href} prefetch={prefetch} {...props}>
      {children}
    </Link>
  );
}
