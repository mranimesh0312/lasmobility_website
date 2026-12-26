import Link from "@/components/ui/NavLink";
import { SITE } from "@/data/site";
import s from "./Crumbs.module.css";

export interface Crumb {
  href: string;
  label: string;
}

/** Where this page sits: links to the pages above it, then its own name. Also printed as BreadcrumbList data. */
export default function Crumbs({ trail, here }: { trail: Crumb[]; here: string }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      ...trail.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.label, item: `${SITE.url}${c.href}` })),
      { "@type": "ListItem", position: trail.length + 1, name: here },
    ],
  };
  return (
    <nav className={s.crumbs} aria-label="Breadcrumb">
      <ol>
        {trail.map((c) => (
          <li key={c.href}>
            <Link href={c.href}>{c.label}</Link>
          </li>
        ))}
        <li aria-current="page">{here}</li>
      </ol>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
    </nav>
  );
}
