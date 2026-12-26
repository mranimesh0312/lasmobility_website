import Link from "@/components/ui/NavLink";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import Icon, { type IconName } from "./Icon";
import s from "./Button.module.css";

type Variant = "primary" | "secondary" | "quiet" | "crit";
type Size = "md" | "sm";

interface Common {
  variant?: Variant;
  size?: Size;
  /** Icon after the label. Arrows move a little on hover. */
  icon?: IconName | null;
  /** Icon before the label. */
  iconBefore?: IconName;
  loading?: boolean;
  block?: boolean;
  children: ReactNode;
}

type AsButton = Common & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & { href?: undefined };
type AsLink = Common & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "children" | "href"> & { href: string };

export type ButtonProps = AsButton | AsLink;

function cls(variant: Variant, size: Size, block?: boolean, extra?: string) {
  return [s.btn, s[variant], s[size], block ? s.block : "", extra ?? ""].filter(Boolean).join(" ");
}

export default function Button(props: ButtonProps) {
  const { variant = "primary", size = "md", icon, iconBefore, loading, block, children, className, ...rest } = props;
  const inner = (
    <>
      {iconBefore ? <Icon name={iconBefore} size={size === "sm" ? 18 : 20} /> : null}
      <span className={s.label}>{children}</span>
      {loading ? <span className={s.spinner} aria-hidden="true" /> : icon ? <Icon name={icon} size={size === "sm" ? 18 : 20} className={s.icon} /> : null}
    </>
  );

  if (props.href !== undefined) {
    const { href, ...a } = rest as Omit<AsLink, keyof Common>;
    // Other sites, phone and mail links, and jumps within the page are plain anchors: the router has nothing to do.
    const plain = /^(https?:|tel:|mailto:|#)/.test(href);
    if (plain) {
      return (
        <a href={href} className={cls(variant, size, block, className)} {...a}>
          {inner}
        </a>
      );
    }
    return (
      <Link href={href} className={cls(variant, size, block, className)} {...a}>
        {inner}
      </Link>
    );
  }

  const b = rest as Omit<AsButton, keyof Common>;
  return (
    <button
      type="button"
      {...b}
      className={cls(variant, size, block, className)}
      aria-busy={loading || undefined}
      disabled={b.disabled || loading}
      data-loading={loading || undefined}
    >
      {inner}
    </button>
  );
}
