"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentProps, PointerEvent } from "react";

/**
 * A link in the header, the menus or the footer.
 *
 * Next.js fetches the page behind every link that comes on screen. That suits
 * a few links inside a page. It does not suit forty in a footer: reaching the
 * bottom of any page cost a phone about 1.9 MB of pages nobody had asked for.
 * These links fetch nothing until the visitor aims at one, with the pointer
 * over it or a finger down on it, which is still ahead of the click.
 */
export default function NavLink({ href, onPointerEnter, ...rest }: ComponentProps<typeof Link>) {
  const router = useRouter();

  function warm(e: PointerEvent<HTMLAnchorElement>) {
    if (typeof href === "string" && href.startsWith("/")) router.prefetch(href);
    onPointerEnter?.(e);
  }

  return <Link href={href} prefetch={false} onPointerEnter={warm} {...rest} />;
}
