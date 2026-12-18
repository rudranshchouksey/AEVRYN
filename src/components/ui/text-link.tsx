import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { ArrowUpRight } from "./icons";

/**
 * Inline / standalone text link. The underline draws in from the left on
 * hover and focus. In running text (tone "link") a resting hairline keeps it
 * identifiable as a link — colour is never the only cue.
 */
export function TextLink({
  href,
  children,
  tone = "link",
  icon = false,
  className,
  ...rest
}: {
  href: ComponentProps<typeof Link>["href"];
  children: ReactNode;
  /** "link" = Violet/Lilac role; "inherit" = current text colour (nav, footer). */
  tone?: "link" | "inherit";
  icon?: boolean;
  className?: string;
} & Omit<ComponentProps<typeof Link>, "href" | "className" | "children">) {
  return (
    <Link
      href={href}
      className={cn(
        "group/tl relative inline-flex items-baseline gap-1 bg-no-repeat",
        "bg-[linear-gradient(currentColor,currentColor),linear-gradient(var(--line-strong),var(--line-strong))]",
        "bg-[position:0_100%,0_100%]",
        // "link" tone (inline, in running text) keeps a resting hairline so colour is never the only cue;
        // "inherit" tone (nav lists, where context already says "link") draws its underline on hover/focus only.
        tone === "link" ? "bg-[length:0%_1px,100%_1px] text-link" : "bg-[length:0%_1px,0%_1px] text-inherit",
        "transition-[background-size] duration-[var(--animate-duration-base)] ease-[var(--ease-cinematic)]",
        "hover:bg-[length:100%_1px,100%_1px] focus-visible:bg-[length:100%_1px,100%_1px]",
        className,
      )}
      {...rest}
    >
      {children}
      {icon && (
        <ArrowUpRight className="self-center transition-transform duration-[var(--animate-duration-base)] ease-[var(--ease-cinematic)] group-hover/tl:-translate-y-0.5 group-hover/tl:translate-x-0.5" />
      )}
    </Link>
  );
}
