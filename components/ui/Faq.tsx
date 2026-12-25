import type { ReactNode } from "react";
import s from "./Faq.module.css";

export interface FaqItem {
  q: string;
  /** Plain text: also used for the search-engine version of the answer. */
  a: string;
  /** Extra content under the answer, such as a link. */
  more?: ReactNode;
}

interface FaqProps {
  items: FaqItem[];
  /** Give a name to let only one answer stay open at a time. */
  name?: string;
  className?: string;
}

/** Questions and answers. Native disclosure elements: works without scripts. */
export default function Faq({ items, name, className }: FaqProps) {
  return (
    <div className={[s.faq, className ?? ""].join(" ")}>
      {items.map((it) => (
        <details key={it.q} className={s.item} name={name}>
          <summary>
            <h3>{it.q}</h3>
            <span className={s.mark} aria-hidden="true" />
          </summary>
          <div className={s.answer}>
            <p>{it.a}</p>
            {it.more}
          </div>
        </details>
      ))}
    </div>
  );
}

/** FAQPage structured data for the same list. */
export function FaqJsonLd({ items }: { items: FaqItem[] }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((it) => ({
      "@type": "Question",
      name: it.q,
      acceptedAnswer: { "@type": "Answer", text: it.a },
    })),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}
