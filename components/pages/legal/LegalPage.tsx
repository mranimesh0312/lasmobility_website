import Icon from "@/components/ui/Icon";
import PageHead from "@/components/ui/PageHead";
import type { LegalDoc } from "./text";
import s from "./LegalPage.module.css";

/** A fragment address for a heading: "Data Retention" becomes "data-retention". */
const anchor = (heading: string) =>
  heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/**
 * The layout shared by the privacy policy and the terms of service. It sets
 * the words it is given and adds none of its own, apart from navigation: the
 * breadcrumb and the "On this page" links.
 */
export default function LegalPage({ doc }: { doc: LegalDoc }) {
  return (
    <>
      <PageHead trail={[{ href: "/", label: "Home" }]} here={doc.title} title={doc.title} tight />

      <section className={s.body} data-tone="white">
        <div className={`wrap ${s.grid}`}>
          <p className={s.notice}>
            <Icon name="info" size={22} />
            <span>{doc.notice}</span>
          </p>

          <nav className={s.toc} aria-labelledby="toc-title">
            <h2 id="toc-title" className={s.tocTitle}>
              On this page
            </h2>
            <ol>
              {doc.sections.map((section) => (
                <li key={section.heading}>
                  <a href={`#${anchor(section.heading)}`}>{section.heading}</a>
                </li>
              ))}
            </ol>
          </nav>

          <div className={`prose ${s.text}`}>
            {doc.sections.flatMap((section) => [
              <h2 key={`${section.heading}-h`} id={anchor(section.heading)}>
                {section.heading}
              </h2>,
              <p key={`${section.heading}-p`}>{section.body}</p>,
            ])}
          </div>
        </div>
      </section>
    </>
  );
}
