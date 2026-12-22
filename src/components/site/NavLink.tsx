import Link from "next/link";
import type { ComponentProps } from "react";
import { isBuilt } from "@/config/menu";
import { cn } from "@/lib/cn";

type NavLinkProps = Omit<ComponentProps<typeof Link>, "href"> & {
  href: string;
  current?: boolean;
};

/**
 * Menu link. External and tel: links use a plain <a>.
 * Links to pages not built yet only render in development, with a "soon" mark.
 */
export function NavLink({ href, current, className, children, ...rest }: NavLinkProps) {
  const built = isBuilt(href);
  const mark = !built && (
    <span className="ml-1.5 rounded-[3px] border border-dashed border-current px-1 align-middle text-[12px] font-semibold opacity-80">
      soon
    </span>
  );
  if (/^(tel:|mailto:|https?:)/.test(href)) {
    const external = href.startsWith("http");
    return (
      <a
        href={href}
        className={className}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...(rest as ComponentProps<"a">)}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} aria-current={current ? "page" : undefined} className={cn(className)} {...rest}>
      {children}
      {mark}
    </Link>
  );
}
