import Icon from "@/components/ui/Icon";
import s from "./ArrowText.module.css";

/**
 * Link text with an arrow after it. The arrow is tied to the last word, so
 * when the text wraps the arrow never drops to a line of its own.
 */
export default function ArrowText({ children: text, size = 18 }: { children: string; size?: number }) {
  const at = text.lastIndexOf(" ");
  return (
    <>
      {at > 0 ? text.slice(0, at + 1) : null}
      <span className={s.last}>
        {at > 0 ? text.slice(at + 1) : text}
        <Icon name="arrow-right" size={size} />
      </span>
    </>
  );
}
