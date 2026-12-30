"use client";

import Link from "@/components/ui/NavLink";
import { useEffect, useRef, useState, type FormEvent } from "react";
import Icon from "@/components/ui/Icon";
import { CHAT_ANSWERS, CHAT_FALLBACK, findAnswer, type ChatAnswer } from "@/data/chatAnswers";
import { COMPANY } from "@/data/company";
import { useDemo } from "./DemoContext";
import s from "./ChatPanel.module.css";

interface Turn {
  id: number;
  from: "you" | "las";
  text: string;
  answer?: ChatAnswer;
  fallback?: boolean;
}

interface ChatPanelProps {
  open: boolean;
  onClose: () => void;
}

export default function ChatPanel({ open, onClose }: ChatPanelProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const nextId = useRef(1);
  const [turns, setTurns] = useState<Turn[]>([]);
  const { openDemo } = useDemo();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      // Phones get the whole screen and a focus trap; desktops keep the page usable.
      if (window.matchMedia("(max-width: 47.99em)").matches) d.showModal();
      else d.show();
      inputRef.current?.focus({ preventScroll: true });
    } else if (!open && d.open) {
      d.close();
    }
  }, [open]);

  // After a question, the question itself goes to the top of the box with its
  // answer under it, so a long answer is read from its start, not its end.
  useEffect(() => {
    const box = scrollRef.current;
    if (!box || !turns.length) return;
    const asked = box.querySelectorAll<HTMLElement>('[data-from="you"]');
    const last = asked[asked.length - 1];
    if (!last) return;
    const top = box.scrollTop + last.getBoundingClientRect().top - box.getBoundingClientRect().top - 12;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    box.scrollTo({ top, behavior: still ? "auto" : "smooth" });
  }, [turns]);

  function ask(text: string, known?: ChatAnswer) {
    const clean = text.trim();
    if (!clean) return;
    const hit = known ?? findAnswer(clean);
    setTurns((t) => [
      ...t,
      { id: nextId.current++, from: "you", text: clean },
      hit
        ? { id: nextId.current++, from: "las", text: hit.answer, answer: hit }
        : { id: nextId.current++, from: "las", text: CHAT_FALLBACK, fallback: true },
    ]);
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const input = inputRef.current;
    if (!input) return;
    ask(input.value);
    input.value = "";
  }

  const asked = new Set(turns.map((t) => t.answer?.id).filter(Boolean));
  const suggestions = CHAT_ANSWERS.filter((a) => !asked.has(a.id)).slice(0, turns.length ? 4 : 6);

  return (
    <dialog
      ref={ref}
      className={`${s.panel} no-print`}
      data-tone="white"
      aria-labelledby="chat-title"
      onClose={onClose}
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose();
      }}
    >
      <div className={s.head}>
        <div>
          <h2 id="chat-title">Questions</h2>
          <p>Prepared answers, not a person.</p>
        </div>
        <button type="button" className={s.close} onClick={onClose}>
          <Icon name="close" size={22} />
          <span className="visually-hidden">Close questions</span>
        </button>
      </div>

      <div className={s.scroll} ref={scrollRef} role="group" aria-label="Conversation and common questions" tabIndex={0}>
        <div className={s.log} role="log" aria-live="polite" aria-label="Conversation">
          {turns.length === 0 ? (
            <p className={s.empty}>
              Pick a question or type your own. For anything else, call{" "}
              <a href={COMPANY.phoneHref}>{COMPANY.phone}</a>.
            </p>
          ) : (
            turns.map((t) => (
              <div key={t.id} className={s.turn} data-from={t.from}>
                <span className="visually-hidden">{t.from === "you" ? "You asked: " : "Answer: "}</span>
                <p>{t.text}</p>
                {t.answer?.link ? (
                  <Link className={s.more} href={t.answer.link.href} onClick={onClose}>
                    {t.answer.link.label}
                    <Icon name="arrow-right" size={16} />
                  </Link>
                ) : null}
                {t.answer?.offerDemo || t.fallback ? (
                  <button
                    type="button"
                    className={s.more}
                    onClick={() => {
                      onClose();
                      openDemo("questions box");
                    }}
                  >
                    Leave your number
                    <Icon name="arrow-right" size={16} />
                  </button>
                ) : null}
              </div>
            ))
          )}
        </div>

        {suggestions.length ? (
          <ul className={s.suggest} aria-label="Common questions">
            {suggestions.map((a) => (
              <li key={a.id}>
                <button type="button" onClick={() => ask(a.question, a)}>
                  {a.question}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <form className={s.ask} onSubmit={onSubmit}>
        <label className="visually-hidden" htmlFor="chat-input">
          Your question
        </label>
        <input id="chat-input" ref={inputRef} type="text" placeholder="Type a question" autoComplete="off" maxLength={200} />
        <button type="submit">
          <Icon name="send" size={20} />
          <span className="visually-hidden">Send</span>
        </button>
      </form>
    </dialog>
  );
}
