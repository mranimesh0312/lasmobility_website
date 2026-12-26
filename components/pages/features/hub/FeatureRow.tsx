import Link from "@/components/ui/NavLink";
import Icon from "@/components/ui/Icon";
import type { FeatureLink } from "@/data/site";
import s from "./FeatureRow.module.css";

/** A planned feature's line starts with "Planned:". Beside a "Planned" tag the word is not said twice. */
function lineOf(feature: FeatureLink) {
  if (feature.status !== "planned") return feature.line;
  const rest = feature.line.replace(/^Planned:\s*/, "");
  return rest.charAt(0).toUpperCase() + rest.slice(1);
}

/**
 * One feature as a link: its name, one line about it and an arrow. `wide`
 * sets name and line side by side on larger screens, for a full-width list.
 */
export default function FeatureRow({ feature, wide }: { feature: FeatureLink; wide?: boolean }) {
  return (
    <Link href={feature.href} className={s.link} data-wide={wide ? "" : undefined}>
      {/* The spaces keep the words apart when the link is read out as one name. */}
      <span className={s.name}>
        {feature.name} {feature.status === "planned" ? <span className="tag">Planned</span> : null}
      </span>{" "}
      <Icon name="arrow-right" size={20} className={s.arrow} />
      <span className={s.line}>{lineOf(feature)}</span>
    </Link>
  );
}
