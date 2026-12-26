"use client";

import Link from "@/components/ui/NavLink";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import Vehicle from "@/components/art/Vehicle";
import Logo from "@/components/brand/Logo";
import Icon from "@/components/ui/Icon";
import { COMPANY_LINKS, FEATURES, INDUSTRIES, OPERATIONS, PROBLEMS, SITE } from "@/data/site";
import DemoButton from "./DemoButton";
import MobileMenu from "./MobileMenu";
import s from "./Header.module.css";

type MenuKey = "features" | "solutions" | "industries" | "company";

type TopItem =
  | { kind: "menu"; key: MenuKey; label: string; hub: string }
  | { kind: "link"; href: string; label: string };

const TOP: TopItem[] = [
  { kind: "menu", key: "features", label: "Features", hub: "/features" },
  { kind: "link", href: "/rent360", label: "Rent360" },
  { kind: "menu", key: "solutions", label: "Solutions", hub: "/solutions" },
  { kind: "menu", key: "industries", label: "Industries", hub: "/industries" },
  { kind: "link", href: "/ai-intelligence", label: "AI" },
  { kind: "menu", key: "company", label: "Company", hub: "/about" },
];

function PanelLink({ href, name, line, tag, art }: { href: string; name: string; line?: string; tag?: string; art?: ReactNode }) {
  return (
    <li>
      <Link className={s.link} href={href} data-art={art ? "" : undefined}>
        {art}
        <span>
          <span className={s.linkName}>
            {name}
            {tag ? <span className="tag">{tag}</span> : null}
          </span>
          {line ? <span className={s.linkLine}>{line}</span> : null}
        </span>
      </Link>
    </li>
  );
}

function Intro({ title, text, href, cta }: { title: string; text: string; href: string; cta: string }) {
  return (
    <div className={s.intro}>
      <p className={s.introTitle}>{title}</p>
      <p className={s.introText}>{text}</p>
      <Link className={s.introLink} href={href}>
        {cta}
        <Icon name="arrow-right" size={18} />
      </Link>
    </div>
  );
}

/** The panels as they are sent to the browser. The industry drawings are left
    out until that menu is first opened: they are most of the header's markup. */
const panels = (art: boolean): Record<MenuKey, ReactNode> => ({
  features: (
    <>
      <Intro
        title="Features"
        text="Each one starts at a part of the vehicle: the tracker, the tank, the cargo space, the driver's seat."
        href="/features"
        cta="See the whole vehicle"
      />
      <ul className={s.links} data-cols="3">
        {FEATURES.map((f) => (
          <PanelLink key={f.slug} href={f.href} name={f.name} line={f.line} tag={f.status === "planned" ? "Planned" : undefined} />
        ))}
      </ul>
    </>
  ),
  solutions: (
    <>
      <Intro
        title="Solutions"
        text="Start from the problem you have. Each one links to the features that deal with it."
        href="/solutions"
        cta="All solutions"
      />
      <div className={s.groups}>
        <div>
          <p className={s.groupTitle}>By problem</p>
          <ul className={s.links} data-cols="1">
            {PROBLEMS.map((p) => (
              <PanelLink key={p.id} href={p.href} name={p.name} line={p.line} />
            ))}
          </ul>
        </div>
        <div>
          <p className={s.groupTitle}>By operation</p>
          <ul className={s.links} data-cols="2">
            {OPERATIONS.map((o) => (
              <PanelLink key={o.slug} href={o.href} name={o.name} line={o.line} />
            ))}
          </ul>
        </div>
      </div>
    </>
  ),
  industries: (
    <>
      <Intro
        title="Industries"
        text="Eight kinds of fleet, each with the problems it meets every day and the features that answer them."
        href="/industries"
        cta="All industries"
      />
      <ul className={s.links} data-cols="2">
        {INDUSTRIES.map((i) => (
          <PanelLink
            key={i.slug}
            href={i.href}
            name={i.name}
            line={i.line}
            art={<span className={s.linkArt}>{art ? <Vehicle kind={i.vehicle} /> : null}</span>}
          />
        ))}
      </ul>
    </>
  ),
  company: (
    <>
      <Intro
        title="Company"
        text="LAS Mobility is built in Gurugram by LAS Tech Pvt. Ltd."
        href="/about"
        cta="About us"
      />
      <ul className={s.links} data-cols="3">
        {COMPANY_LINKS.filter((c) => c.href !== "/about").map((c) => (
          <PanelLink key={c.href} href={c.href} name={c.name} line={c.line} />
        ))}
      </ul>
    </>
  ),
});

const MENU_KEYS: MenuKey[] = ["features", "solutions", "industries", "company"];

export default function Header() {
  const pathname = usePathname() ?? "/";
  const [open, setOpen] = useState<MenuKey | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [art, setArt] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const triggers = useRef<Partial<Record<MenuKey, HTMLButtonElement | null>>>({});

  const clearTimer = () => window.clearTimeout(timer.current);

  useEffect(() => {
    setOpen(null);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (open === "industries") setArt(true);
  }, [open]);
  const content = panels(art || open === "industries");

  const close = useCallback((refocus: boolean) => {
    setOpen((cur) => {
      if (cur && refocus) triggers.current[cur]?.focus();
      return null;
    });
  }, []);

  function onKeyDown(e: KeyboardEvent<HTMLElement>) {
    if (e.key === "Escape" && open) {
      e.stopPropagation();
      close(true);
    }
  }

  function onTriggerKey(e: KeyboardEvent<HTMLButtonElement>, key: MenuKey) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(key);
      requestAnimationFrame(() => {
        rootRef.current?.querySelector<HTMLElement>(`#menu-${key} a`)?.focus();
      });
    }
  }

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));
  const menuActive = (key: MenuKey, hub: string) =>
    key === "company" ? COMPANY_LINKS.some((c) => isActive(c.href)) : isActive(hub);

  return (
    <header
      ref={rootRef}
      className={`${s.header} no-print`}
      data-tone="night"
      data-scrolled={scrolled ? "" : undefined}
      data-open={open ? "" : undefined}
      onKeyDown={onKeyDown}
      onPointerLeave={(e) => {
        if (e.pointerType !== "mouse" || !open) return;
        clearTimer();
        timer.current = window.setTimeout(() => setOpen(null), 220);
      }}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") clearTimer();
      }}
      onBlur={(e) => {
        if (open && !e.currentTarget.contains(e.relatedTarget as Node | null) && e.relatedTarget) setOpen(null);
      }}
    >
      <div className={`wrap ${s.bar}`}>
        <Link href="/" className={s.logo}>
          <Logo className={s.logoArt} />
          <span className="visually-hidden"> home</span>
        </Link>

        <nav className={s.nav} aria-label="Main">
          <ul>
            {TOP.map((item) =>
              item.kind === "link" ? (
                <li key={item.href}>
                  <Link
                    className={s.item}
                    href={item.href}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    onPointerEnter={(e) => {
                      if (e.pointerType !== "mouse" || !open) return;
                      clearTimer();
                      timer.current = window.setTimeout(() => setOpen(null), 120);
                    }}
                  >
                    {item.label}
                  </Link>
                </li>
              ) : (
                <li key={item.key}>
                  <button
                    type="button"
                    className={s.item}
                    ref={(el) => {
                      triggers.current[item.key] = el;
                    }}
                    aria-expanded={open === item.key}
                    aria-controls={`menu-${item.key}`}
                    data-active={menuActive(item.key, item.hub) ? "" : undefined}
                    onClick={() => {
                      clearTimer();
                      setOpen((cur) => (cur === item.key ? null : item.key));
                    }}
                    onKeyDown={(e) => onTriggerKey(e, item.key)}
                    onPointerEnter={(e) => {
                      if (e.pointerType !== "mouse") return;
                      clearTimer();
                      timer.current = window.setTimeout(() => setOpen(item.key), open ? 60 : 110);
                    }}
                  >
                    {item.label}
                    <Icon name="chevron-down" size={16} className={s.chev} />
                  </button>
                </li>
              )
            )}
          </ul>
        </nav>

        <div className={s.actions}>
          <a className={s.login} href={SITE.appLoginUrl}>
            Log in
          </a>
          <DemoButton size="sm" icon={null} source="header" className={s.demo} />
          <button
            type="button"
            className={s.menuBtn}
            aria-haspopup="dialog"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(true)}
          >
            Menu
            <Icon name="menu" size={22} />
          </button>
        </div>
      </div>

      {MENU_KEYS.map((key) => (
        <div key={key} id={`menu-${key}`} className={s.panel} hidden={open !== key}>
          <div className={`wrap ${s.panelInner}`}>{content[key]}</div>
        </div>
      ))}

      <MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} pathname={pathname} />
    </header>
  );
}
