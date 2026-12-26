import Link from "@/components/ui/NavLink";
import Icon from "@/components/ui/Icon";
import type { PageLink } from "./data";
import s from "./PageLinks.module.css";

interface PageLinksProps {
  links: PageLink[];
  /** Names the list for someone who cannot see the heading beside it. */
  labelledBy?: string;
  className?: string;
}

/**
 * Pages to read next, as a ruled list: the name set large, one line on what
 * is there, and an arrow. Each row is one link.
 */
export default function PageLinks({ links, labelledBy, className }: PageLinksProps) {
  return (
    <ul className={[s.list, className ?? ""].join(" ")} aria-labelledby={labelledBy}>
      {links.map((link) => (
        <li key={link.href}>
          <Link href={link.href} className={s.link}>
            <span className={s.name}>{link.name}</span>{" "}
            <span className={s.line}>{link.line}</span>
            <Icon name="arrow-right" size={22} className={s.arrow} />
          </Link>
        </li>
      ))}
    </ul>
  );
}
