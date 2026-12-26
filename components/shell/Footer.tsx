import Link from "@/components/ui/NavLink";
import RoadLine from "@/components/art/RoadLine";
import Vehicle from "@/components/art/Vehicle";
import Logo from "@/components/brand/Logo";
import Icon from "@/components/ui/Icon";
import { COMPANY } from "@/data/company";
import { COMPANY_LINKS, FEATURES, INDUSTRIES, LEGAL_LINKS, OPERATIONS, PROBLEMS, SITE } from "@/data/site";
import s from "./Footer.module.css";

const COLUMNS: { title: string; links: { href: string; name: string }[] }[] = [
  {
    title: "Features",
    links: [{ href: "/features", name: "All features" }, ...FEATURES.map((f) => ({ href: f.href, name: f.name }))],
  },
  {
    title: "Solutions",
    links: [
      { href: "/solutions", name: "All solutions" },
      ...PROBLEMS.map((p) => ({ href: p.href, name: p.name })),
      ...OPERATIONS.map((o) => ({ href: o.href, name: o.name })),
    ],
  },
  {
    title: "Industries",
    links: [{ href: "/industries", name: "All industries" }, ...INDUSTRIES.map((i) => ({ href: i.href, name: i.name }))],
  },
  {
    title: "Product",
    links: [
      { href: "/rent360", name: "Rent360" },
      { href: "/ai-intelligence", name: "AI in the product" },
      { href: "/experience", name: "3D experience" },
      { href: "/rent360/experience", name: "Rent360 in 3D" },
      { href: "/coming-soon", name: "Coming soon" },
    ],
  },
  {
    title: "Company",
    links: COMPANY_LINKS.map((c) => ({ href: c.href, name: c.name })),
  },
];

export default function Footer() {
  return (
    <footer className={`${s.footer} later`} data-tone="ink">
      <RoadLine className={s.road} bare>
        <Vehicle kind="car" scaled />
        <Vehicle kind="van" scaled />
        <Vehicle kind="reefer" scaled />
        <Vehicle kind="bus" scaled />
      </RoadLine>

      <div className={`wrap ${s.top}`}>
        <div className={s.brand}>
          <Link href="/" className={s.logo}>
            <Logo className={s.logoArt} reuse />
            <span className="visually-hidden"> home</span>
          </Link>
          <p className={s.line}>{SITE.tagline}.</p>
          <address className={s.contact}>
            <a href={COMPANY.phoneHref}>
              <Icon name="phone" size={20} />
              {COMPANY.phone}
            </a>
            <a href={COMPANY.emailHref}>
              <Icon name="mail" size={20} />
              {COMPANY.email}
            </a>
            <span>
              <Icon name="pin" size={20} />
              <span>
                {COMPANY.addressLines.map((l) => (
                  <span key={l} className={s.addrLine}>
                    {l}
                  </span>
                ))}
              </span>
            </span>
          </address>
        </div>

        <nav className={s.cols} aria-label="Footer">
          {COLUMNS.map((col) => (
            <div key={col.title} className={s.col}>
              <h2>{col.title}</h2>
              <ul>
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href}>{l.name}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className={`wrap ${s.base}`}>
        <p>
          © {new Date().getFullYear()} {COMPANY.legalName} {COMPANY.brandLine}
        </p>
        <ul className={s.legal}>
          {LEGAL_LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href}>{l.name}</Link>
            </li>
          ))}
          <li>
            <a href={SITE.appLoginUrl}>Log in</a>
          </li>
        </ul>
        <ul className={s.social}>
          <li>
            <a href={COMPANY.linkedin} rel="noopener noreferrer" target="_blank">
              <Icon name="linkedin" size={22} />
              <span className="visually-hidden">LAS Mobility on LinkedIn (opens in a new tab)</span>
            </a>
          </li>
          <li>
            <a href={COMPANY.instagram} rel="noopener noreferrer" target="_blank">
              <Icon name="instagram" size={22} />
              <span className="visually-hidden">LAS Mobility on Instagram (opens in a new tab)</span>
            </a>
          </li>
          <li>
            <a href={COMPANY.facebook} rel="noopener noreferrer" target="_blank">
              <Icon name="facebook" size={22} />
              <span className="visually-hidden">LAS Mobility on Facebook (opens in a new tab)</span>
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
