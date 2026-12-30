"use client";

import Link from "@/components/ui/NavLink";
import { useEffect, useRef, useState } from "react";
import Logo from "@/components/brand/Logo";
import Icon from "@/components/ui/Icon";
import { COMPANY } from "@/data/company";
import { COMPANY_LINKS, FEATURES, INDUSTRIES, OPERATIONS, PROBLEMS, SITE } from "@/data/site";
import { useDemo } from "./DemoContext";
import ThemeSwitch from "./ThemeSwitch";
import s from "./MobileMenu.module.css";

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
  pathname: string;
}

interface Group {
  title: string;
  hub: { href: string; label: string };
  links: { href: string; name: string }[];
}

const GROUPS: Group[] = [
  {
    title: "Features",
    hub: { href: "/features", label: "All features" },
    links: FEATURES.map((f) => ({ href: f.href, name: f.name })),
  },
  {
    title: "Solutions",
    hub: { href: "/solutions", label: "All solutions" },
    links: [...PROBLEMS.map((p) => ({ href: p.href, name: p.name })), ...OPERATIONS.map((o) => ({ href: o.href, name: o.name }))],
  },
  {
    title: "Industries",
    hub: { href: "/industries", label: "All industries" },
    links: INDUSTRIES.map((i) => ({ href: i.href, name: i.name })),
  },
  {
    title: "Company",
    hub: { href: "/about", label: "About LAS Mobility" },
    links: COMPANY_LINKS.filter((c) => c.href !== "/about").map((c) => ({ href: c.href, name: c.name })),
  },
];

/** Full-screen menu for phones and tablets. A native dialog: the browser
    traps focus, closes on Escape and hands focus back to the Menu button. */
export default function MobileMenu({ open, onClose, pathname }: MobileMenuProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const { openDemo } = useDemo();
  // The same links are in the header menus and the footer, so the page is
  // sent without this copy; it is built the first time the menu opens.
  const [used, setUsed] = useState(false);
  useEffect(() => {
    if (open) setUsed(true);
  }, [open]);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      // The browser would put focus on the first link (the logo) and may ring it. The menu
      // itself takes focus instead; the first Tab then goes to the logo as before.
      d.focus({ preventScroll: true });
    } else if (!open && d.open) d.close();
  }, [open]);

  // Leaving the phone layout with the menu open would strand a modal.
  useEffect(() => {
    if (!open) return;
    const mq = window.matchMedia("(min-width: 70em)");
    const onChange = () => mq.matches && onClose();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [open, onClose]);

  const current = (href: string) => (pathname === href ? ("page" as const) : undefined);

  return (
    <dialog ref={ref} className={s.menu} data-tone="night" aria-label="Menu" tabIndex={-1} onClose={onClose}>
      {open || used ? (
        <>
      <div className={s.top}>
        <Link href="/" className={s.logo} onClick={onClose}>
          <Logo className={s.logoArt} reuse />
          <span className="visually-hidden"> home</span>
        </Link>
        <button type="button" className={s.close} onClick={onClose}>
          Close
          <Icon name="close" size={22} />
        </button>
      </div>

      <nav className={s.nav} aria-label="Main">
        <ul>
          <li>
            <details className={s.group} name="mobile-nav">
              <summary>
                {GROUPS[0].title}
                <Icon name="chevron-down" size={22} />
              </summary>
              <GroupLinks group={GROUPS[0]} current={current} onClose={onClose} />
            </details>
          </li>
          <li>
            <Link className={s.direct} href="/rent360" aria-current={current("/rent360")} onClick={onClose}>
              Rent360
            </Link>
          </li>
          {GROUPS.slice(1, 3).map((g) => (
            <li key={g.title}>
              <details className={s.group} name="mobile-nav">
                <summary>
                  {g.title}
                  <Icon name="chevron-down" size={22} />
                </summary>
                <GroupLinks group={g} current={current} onClose={onClose} />
              </details>
            </li>
          ))}
          <li>
            <Link className={s.direct} href="/ai-intelligence" aria-current={current("/ai-intelligence")} onClick={onClose}>
              AI
            </Link>
          </li>
          <li>
            <details className={s.group} name="mobile-nav">
              <summary>
                {GROUPS[3].title}
                <Icon name="chevron-down" size={22} />
              </summary>
              <GroupLinks group={GROUPS[3]} current={current} onClose={onClose} />
            </details>
          </li>
        </ul>
      </nav>

      <div className={s.foot}>
        <div className={s.footMain}>
          <button
            type="button"
            className={s.demo}
            onClick={() => {
              onClose();
              openDemo("menu");
            }}
          >
            Book a demo
            <Icon name="arrow-right" size={20} />
          </button>
          <a className={s.call} href={COMPANY.phoneHref}>
            <Icon name="phone" size={20} />
            <span>
              Call<span className={s.callNumber}> {COMPANY.phone}</span>
            </span>
          </a>
        </div>
        <div className={s.footMore}>
          <a className={s.footLink} href={SITE.appLoginUrl}>
            <Icon name="external" size={20} />
            Log in to the app
          </a>
          <ThemeSwitch variant="pair" />
        </div>
      </div>
        </>
      ) : null}
    </dialog>
  );
}

function GroupLinks({
  group,
  current,
  onClose,
}: {
  group: Group;
  current: (href: string) => "page" | undefined;
  onClose: () => void;
}) {
  return (
    <ul className={s.sub}>
      <li>
        <Link href={group.hub.href} aria-current={current(group.hub.href)} onClick={onClose} className={s.hub}>
          {group.hub.label}
          <Icon name="arrow-right" size={18} />
        </Link>
      </li>
      {group.links.map((l) => (
        <li key={l.href}>
          <Link href={l.href} aria-current={current(l.href)} onClick={onClose}>
            {l.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}
