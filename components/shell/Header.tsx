"use client";

import Link from "@/components/ui/NavLink";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import Vehicle from "@/components/art/Vehicle";
import Logo from "@/components/brand/Logo";
import Icon, { type IconName } from "@/components/ui/Icon";
import { COMPANY } from "@/data/company";
import { COMPANY_LINKS, FEATURES, INDUSTRIES, LEGAL_LINKS, OPERATIONS, PROBLEMS, SITE } from "@/data/site";
import DemoButton from "./DemoButton";
import MobileMenu from "./MobileMenu";
import ThemeSwitch from "./ThemeSwitch";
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

/** One small drawing per feature, so the nine can be told apart at a glance. */
const FEATURE_ICON: Record<string, IconName> = {
  "live-tracking": "locate",
  "route-analytics": "route",
  "route-optimization": "flag",
  "smart-alerts": "bell",
  "driver-safety": "shield",
  "driver-identification": "key",
  "fuel-monitoring": "drop",
  "temperature-monitoring": "thermo",
  "dash-cam-dvr": "camera",
};

interface PanelLinkProps {
  href: string;
  name: string;
  line?: string;
  tag?: string;
  art?: ReactNode;
  /** The page being read: marked in the menu. */
  current?: boolean;
}

function PanelLink({ href, name, line, tag, art, current }: PanelLinkProps) {
  return (
    <li>
      <Link className={s.link} href={href} data-art={art ? "" : undefined} aria-current={current ? "page" : undefined}>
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

/** The strip along the foot of a menu: the way to its whole section on the
    left, one other way on at the right. */
function Foot({ href, label, children }: { href: string; label: string; children: ReactNode }) {
  return (
    <div className={s.foot}>
      <Link className={s.footMain} href={href}>
        {label}
        <Icon name="arrow-right" size={18} />
      </Link>
      {children}
    </div>
  );
}

const TOUR = (
  <Link className={s.footLink} href="/experience">
    <Icon name="play" size={18} />
    Take the 3D tour
  </Link>
);

/** The four menus. The drawings (feature icons and industry vehicles) are left
    out until a menu is first opened: they are most of the header's markup.
    Their boxes keep their size, so nothing moves. */
const panels = (art: boolean, isActive: (href: string) => boolean): Record<MenuKey, ReactNode> => ({
  features: (
    <>
      <ul className={s.links} data-cols="3">
        {FEATURES.map((f) => (
          <PanelLink
            key={f.slug}
            href={f.href}
            name={f.name}
            line={f.line}
            tag={f.status === "planned" ? "Planned" : undefined}
            current={isActive(f.href)}
            art={<span className={s.glyph}>{art ? <Icon name={FEATURE_ICON[f.slug] ?? "locate"} size={22} /> : null}</span>}
          />
        ))}
      </ul>
      <Foot href="/features" label="All features">
        {TOUR}
      </Foot>
    </>
  ),
  solutions: (
    <>
      <div className={s.groups}>
        <div className={s.group}>
          <p className={s.groupTitle}>By problem</p>
          <ul className={s.links}>
            {PROBLEMS.map((p) => (
              <PanelLink key={p.id} href={p.href} name={p.name} line={p.line} />
            ))}
          </ul>
        </div>
        <div className={s.group}>
          <p className={s.groupTitle}>By operation</p>
          <ul className={s.links}>
            {OPERATIONS.map((o) => (
              <PanelLink key={o.slug} href={o.href} name={o.name} line={o.line} current={isActive(o.href)} />
            ))}
          </ul>
        </div>
      </div>
      <Foot href="/solutions" label="All solutions">
        {TOUR}
      </Foot>
    </>
  ),
  industries: (
    <>
      <ul className={s.links} data-cols="2">
        {INDUSTRIES.map((i) => (
          <PanelLink
            key={i.slug}
            href={i.href}
            name={i.name}
            line={i.line}
            current={isActive(i.href)}
            art={<span className={s.linkArt}>{art ? <Vehicle kind={i.vehicle} /> : null}</span>}
          />
        ))}
      </ul>
      <Foot href="/industries" label="All industries">
        {TOUR}
      </Foot>
    </>
  ),
  company: (
    <>
      <ul className={s.links} data-cols="2">
        {COMPANY_LINKS.map((c) => (
          <PanelLink key={c.href} href={c.href} name={c.name} line={c.line} current={isActive(c.href)} />
        ))}
      </ul>
      <div className={s.foot}>
        <a className={s.footLink} href={COMPANY.phoneHref}>
          <Icon name="phone" size={18} />
          Call {COMPANY.phone}
        </a>
        <span className={s.footSmall}>
          {LEGAL_LINKS.map((l) => (
            <Link key={l.href} href={l.href} aria-current={isActive(l.href) ? "page" : undefined}>
              {l.name}
            </Link>
          ))}
        </span>
      </div>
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
  const barRef = useRef<HTMLDivElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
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
    if (open) setArt(true);
  }, [open]);

  // The menu is one card. It takes the size of the open menu and sits under
  // that menu's button, kept inside the bar's own left and right edges. Set
  // before the browser paints, so the card is never seen in the wrong place;
  // from one menu to the next the card's CSS transitions carry it across.
  useLayoutEffect(() => {
    const pop = popRef.current;
    const bar = barRef.current;
    const trigger = open ? triggers.current[open] : null;
    const panel = open ? pop?.querySelector<HTMLElement>(`#menu-${open}`) : null;
    if (!pop || !bar || !trigger || !panel) return;
    const place = () => {
      const edge = bar.getBoundingClientRect();
      const pad = parseFloat(getComputedStyle(bar).paddingLeft) || 0;
      const min = edge.left + pad;
      const max = edge.right - pad - panel.offsetWidth;
      // The first thing in the card lines up with the button's own label: the
      // card's content starts 1.5rem in from its edge.
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const label = trigger.getBoundingClientRect().left + (parseFloat(getComputedStyle(trigger).paddingLeft) || 0);
      const want = label - 1.5 * rem;
      pop.style.setProperty("--pop-x", `${Math.round(Math.max(min, Math.min(want, max)))}px`);
      pop.style.setProperty("--pop-w", `${panel.offsetWidth}px`);
      pop.style.setProperty("--pop-h", `${panel.offsetHeight}px`);
    };
    place();
    // Text size, zoom or a late font can change the menu's size.
    const watch = new ResizeObserver(place);
    watch.observe(panel);
    window.addEventListener("resize", place);
    return () => {
      watch.disconnect();
      window.removeEventListener("resize", place);
    };
  }, [open]);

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

  // The card comes after the whole bar in the page's order, so Tab alone would
  // leave an open menu for the next button. These keep the order a reader
  // expects: from the button into its menu, through it, and on to what follows
  // the button. The arrow keys move through the menu too.
  function onTriggerKey(e: KeyboardEvent<HTMLButtonElement>, key: MenuKey) {
    const into = e.key === "ArrowDown" || (e.key === "Tab" && !e.shiftKey && open === key);
    if (!into) return;
    e.preventDefault();
    setOpen(key);
    requestAnimationFrame(() => {
      rootRef.current?.querySelector<HTMLElement>(`#menu-${key} a`)?.focus();
    });
  }

  function onPanelKey(e: KeyboardEvent<HTMLDivElement>, key: MenuKey) {
    const stops = Array.from(e.currentTarget.querySelectorAll<HTMLElement>("a[href]"));
    const at = stops.indexOf(document.activeElement as HTMLElement);
    if (at < 0) return;
    const trigger = triggers.current[key];
    let to: HTMLElement | null | undefined;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") to = stops[at + 1] ?? stops[0];
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") to = at === 0 ? trigger : stops[at - 1];
    else if (e.key === "Home") to = stops[0];
    else if (e.key === "End") to = stops[stops.length - 1];
    else if (e.key === "Tab" && e.shiftKey && at === 0) to = trigger;
    else if (e.key === "Tab" && !e.shiftKey && at === stops.length - 1) {
      // Past the last link: on to whatever follows this menu's button in the bar.
      const inBar = Array.from(barRef.current?.querySelectorAll<HTMLElement>("a[href], button") ?? []).filter(
        (el) => el.offsetParent !== null
      );
      to = trigger ? inBar[inBar.indexOf(trigger) + 1] : null;
      if (to) setOpen(null);
    }
    if (!to) return;
    e.preventDefault();
    to.focus();
  }

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));
  const menuActive = (key: MenuKey, hub: string) =>
    key === "company" ? COMPANY_LINKS.some((c) => isActive(c.href)) : isActive(hub);
  const content = panels(art || open !== null, (href) => pathname === href);
  // On the home page the bar lies over the picture until the page is scrolled.
  // The picture is dark in both modes, so the bar takes the deep tone there:
  // white lettering on a light page too. The menu card keeps the page's own
  // tone, so it is the same card wherever it opens.
  const overPicture = pathname === "/" && !scrolled;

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
      <div ref={barRef} className={`wrap ${s.bar}`} data-tone={overPicture ? "ink" : undefined}>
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
          <ThemeSwitch className={s.theme} />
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

      {/* One card for all four menus: it opens once and moves from one to the next. */}
      <div ref={popRef} className={s.pop} hidden={!open}>
        {MENU_KEYS.map((key) => (
          <div
            key={key}
            id={`menu-${key}`}
            className={s.panel}
            data-menu={key}
            hidden={open !== key}
            onKeyDown={(e) => onPanelKey(e, key)}
          >
            {content[key]}
          </div>
        ))}
      </div>

      <MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} pathname={pathname} />
    </header>
  );
}
