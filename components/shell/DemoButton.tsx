"use client";

import type { MouseEvent, ReactNode } from "react";
import Button, { type ButtonProps } from "@/components/ui/Button";
import { useDemo } from "./DemoContext";

interface DemoButtonProps {
  children?: ReactNode;
  /** Where the button sits, for the request email. */
  source?: string;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  icon?: ButtonProps["icon"];
  block?: boolean;
  className?: string;
}

/**
 * "Book a demo". A real link to the contact page that opens the dialog when
 * scripts are running, so it works either way and search engines can follow it.
 */
export default function DemoButton({
  children = "Book a demo",
  source = "",
  variant = "primary",
  size = "md",
  icon = "arrow-right",
  block,
  className,
}: DemoButtonProps) {
  const { openDemo } = useDemo();
  return (
    <Button
      href="/contact#demo"
      variant={variant}
      size={size}
      icon={icon}
      block={block}
      className={className}
      onClick={(e: MouseEvent<HTMLAnchorElement>) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        openDemo(source);
      }}
    >
      {children}
    </Button>
  );
}
