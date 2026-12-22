"use client";

import { useEffect, useId, useRef, useState } from "react";
import s from "@/components/forms/Form.module.scss";

const DOMAINS = [
  "gmail.com",
  "outlook.com",
  "yahoo.com",
  "hotmail.com",
  "icloud.com",
  "proton.me",
];

interface EmailInputProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  required?: boolean;
  /** Overrides the shared field style when the input sits in a custom layout. */
  className?: string;
  style?: React.CSSProperties;
  onFocus?: (e: React.FocusEvent<HTMLInputElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
  id?: string;
  name?: string;
  autoComplete?: string;
  enterKeyHint?: "next" | "done" | "send" | "go";
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
}

/** Email field that offers to finish common mailbox domains after the "@". */
export default function EmailInput({
  value,
  onChange,
  placeholder,
  required,
  className,
  style,
  onFocus,
  onBlur,
  id,
  name,
  autoComplete = "email",
  enterKeyHint = "next",
  "aria-describedby": describedBy,
  "aria-invalid": invalid,
}: EmailInputProps) {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [activeIdx, setActiveIdx] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = `${useId()}-domains`;
  const open = suggestions.length > 0;

  function computeSuggestions(val: string): string[] {
    const at = val.indexOf("@");
    if (at === -1) return [];
    const local = val.slice(0, at);
    const typed = val.slice(at + 1).toLowerCase();
    if (!local) return [];
    // Nothing to offer once the address already ends in a listed domain.
    return DOMAINS.filter((d) => d.startsWith(typed) && d !== typed).map((d) => `${local}@${d}`);
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const v = e.target.value;
    onChange(v);
    setSuggestions(computeSuggestions(v));
    setActiveIdx(-1);
  }

  function pick(suggestion: string) {
    onChange(suggestion);
    setSuggestions([]);
    setActiveIdx(-1);
    inputRef.current?.focus();
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!open) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx((p) => Math.min(p + 1, suggestions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((p) => Math.max(p - 1, 0));
    } else if (e.key === "Enter" && activeIdx >= 0) {
      e.preventDefault();
      pick(suggestions[activeIdx]);
    } else if (e.key === "Escape") {
      // Closes the list only; a surrounding dialog stays open.
      e.preventDefault();
      e.stopPropagation();
      e.nativeEvent.stopImmediatePropagation();
      setSuggestions([]);
    }
  }

  useEffect(() => {
    function handler(e: PointerEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setSuggestions([]);
      }
    }
    document.addEventListener("pointerdown", handler);
    return () => document.removeEventListener("pointerdown", handler);
  }, []);

  return (
    <div className={s.combo} ref={containerRef}>
      <input
        ref={inputRef}
        type="email"
        inputMode="email"
        id={id}
        name={name}
        required={required}
        aria-required={required || undefined}
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className={className ?? s.control}
        style={style}
        autoComplete={autoComplete}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint={enterKeyHint}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open && activeIdx >= 0 ? `${listId}-${activeIdx}` : undefined}
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
        onFocus={onFocus}
        onBlur={(e) => {
          onBlur?.(e);
          setTimeout(() => setSuggestions([]), 120);
        }}
      />
      {open && (
        <ul id={listId} className={s.suggest} role="listbox" aria-label="Email suggestions">
          {suggestions.map((suggestion, i) => {
            const [local, domain] = suggestion.split("@");
            return (
              <li
                key={suggestion}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === activeIdx}
                data-active={i === activeIdx}
                // pointerdown, so the choice lands before the input's blur closes the list
                onPointerDown={(e) => {
                  e.preventDefault();
                  pick(suggestion);
                }}
              >
                <span>{local}</span>
                <b>@{domain}</b>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
