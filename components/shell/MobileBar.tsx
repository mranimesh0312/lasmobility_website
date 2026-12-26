"use client";

import Icon from "@/components/ui/Icon";
import { COMPANY } from "@/data/company";
import { useDemo } from "./DemoContext";
import s from "./MobileBar.module.css";

/**
 * Phones: a fixed bar with the two actions that matter, plus the question
 * button, so nothing floats over it. Wider screens: one small button in the
 * corner for questions.
 */
export default function MobileBar() {
  const { openDemo, openChat } = useDemo();
  return (
    <>
      <div className={`${s.bar} no-print`} data-tone="night" role="region" aria-label="Quick actions">
        <a
          className={s.demo}
          href="/contact#demo"
          onClick={(e) => {
            e.preventDefault();
            openDemo("phone bar");
          }}
        >
          Book a demo
        </a>
        <a className={s.call} href={COMPANY.phoneHref}>
          <Icon name="phone" size={20} />
          Call
        </a>
        <button type="button" className={s.ask} onClick={openChat}>
          <Icon name="chat" size={22} />
          <span className="visually-hidden">Ask a question</span>
        </button>
      </div>
      <button type="button" className={`${s.corner} no-print`} onClick={openChat} title="Ask a question">
        <Icon name="chat" size={20} />
        <span className={s.cornerLabel}>Ask a question</span>
      </button>
    </>
  );
}
