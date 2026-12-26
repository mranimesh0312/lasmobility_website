import Link from "@/components/ui/NavLink";
import type { ReactNode } from "react";
import DemoButton from "@/components/shell/DemoButton";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import s from "./Tour.module.css";

interface OutProps {
  title: string;
  text: ReactNode;
  /** The page that covers the same ground without 3D. */
  to: { href: string; label: string };
  /** Where the demo button sits, for the request email. */
  source: string;
  /** Pages the tour's parts continue on, as a ruled list. */
  pages?: { href: string; name: string; line: string }[];
}

/**
 * The way out, shown after a running tour: the page that covers the same
 * ground in words and product screens, and the demo button.
 */
export default function Out({ title, text, to, source, pages }: OutProps) {
  return (
    <section className="section" data-tone="mist" aria-labelledby="out-title">
      <div className={`wrap ${s.out}`} data-plain={pages ? undefined : ""}>
        <div className={s.outHead}>
          <h2 id="out-title" className={s.outTitle}>
            {title}
          </h2>
          <p className="lead">{text}</p>
          <div className={s.actions}>
            <Button href={to.href}>{to.label}</Button>
            <DemoButton source={source} variant="secondary" icon={null}>
              Book a demo
            </DemoButton>
          </div>
        </div>

        {pages ? (
          <ul className={s.pages}>
            {pages.map((page) => (
              <li key={page.href}>
                <Link href={page.href}>
                  <span className={s.pageName}>{page.name}</span>
                  <span className={s.pageLine}>{page.line}</span>
                  <Icon name="arrow-right" size={20} />
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
