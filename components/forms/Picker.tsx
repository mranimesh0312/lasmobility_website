"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent, ReactNode, RefObject } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Search, X } from "lucide-react";
import s from "./Form.module.scss";

export interface PickerOption {
  value: string;
  label: string;
  /** Right-aligned detail in the list (dial code, fleet tier). */
  meta?: string;
  /** Short leading code in the list (ISO country code). */
  code?: string;
  /** Extra text the search matches against. */
  search?: string;
}

interface PickerProps {
  id: string;
  /** Sheet heading on phones and the listbox name. */
  title: string;
  /** Id of the visible field label. */
  labelId?: string;
  options: PickerOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  describedBy?: string;
  invalid?: boolean;
  /** "field" is a full-width control; "code" is the compact dial-code trigger. */
  variant?: "field" | "code";
  /** Custom trigger content for the selected option. */
  renderValue?: (option: PickerOption) => ReactNode;
  /** Element the desktop popover aligns to (defaults to the trigger). */
  anchorRef?: RefObject<HTMLElement | null>;
}

const SHEET_QUERY = "(max-width: 767.98px)";
const POPOVER_MAX = 348;

/**
 * A select with one list and two presentations: an anchored popover on
 * desktop and a bottom sheet on phones, so nothing is clipped by the viewport
 * or by a scrolling dialog. Keyboard: arrows, Home/End, Enter, Escape.
 */
export default function Picker({
  id,
  title,
  labelId,
  options,
  value,
  onChange,
  placeholder = "Select",
  searchable = false,
  searchPlaceholder = "Search",
  describedBy,
  invalid,
  variant = "field",
  renderValue,
  anchorRef,
}: PickerProps) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"popover" | "sheet">("popover");
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [place, setPlace] = useState<CSSProperties>({});

  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const listId = `${id}-list`;
  const valueId = `${id}-value`;
  const optionId = (i: number) => `${id}-opt-${i}`;

  const selected = options.find((o) => o.value === value);
  // Rows with a detail column need room for both on one line.
  const minWidth = options.some((o) => o.meta && !o.code) ? 350 : 280;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => `${o.label} ${o.meta ?? ""} ${o.code ?? ""} ${o.search ?? ""}`.toLowerCase().includes(q));
  }, [options, query]);

  const position = useCallback(() => {
    const anchor = anchorRef?.current ?? triggerRef.current;
    if (!anchor) return;
    const r = anchor.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    const width = Math.min(Math.max(r.width, minWidth), vw - 16);
    // Wider than its field: grow towards the middle of the viewport.
    const start = r.left + r.width / 2 > vw / 2 ? r.right - width : r.left;
    const left = Math.min(Math.max(8, start), vw - width - 8);
    const below = vh - r.bottom - 14;
    const above = r.top - 14;
    if (below >= 240 || below >= above) {
      setPlace({ top: r.bottom + 6, left, width, maxHeight: Math.max(160, Math.min(POPOVER_MAX, below)) });
    } else {
      setPlace({ bottom: vh - r.top + 6, left, width, maxHeight: Math.max(160, Math.min(POPOVER_MAX, above)) });
    }
  }, [anchorRef, minWidth]);

  const show = useCallback(() => {
    const sheet = window.matchMedia(SHEET_QUERY).matches;
    setMode(sheet ? "sheet" : "popover");
    if (sheet) setPlace({});
    else position();
    setQuery("");
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen(true);
  }, [options, value, position]);

  const hide = useCallback((refocus = true) => {
    setOpen(false);
    if (refocus) triggerRef.current?.focus({ preventScroll: true });
  }, []);

  const choose = useCallback(
    (option: PickerOption | undefined) => {
      if (!option) return;
      onChange(option.value);
      hide();
    },
    [onChange, hide],
  );

  /** Keep the active row inside the list's scrollport without moving the page. */
  const reveal = useCallback((index: number, center = false) => {
    const list = listRef.current;
    const row = list?.children[index] as HTMLElement | undefined;
    if (!list || !row) return;
    if (center) {
      list.scrollTop = row.offsetTop - (list.clientHeight - row.offsetHeight) / 2;
    } else if (row.offsetTop < list.scrollTop) {
      list.scrollTop = row.offsetTop - 6;
    } else if (row.offsetTop + row.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTop = row.offsetTop + row.offsetHeight - list.clientHeight + 6;
    }
  }, []);

  // On open: move focus into the layer and bring the current choice into view.
  useLayoutEffect(() => {
    if (!open) return;
    reveal(active, true);
    // Phones: do not raise the keyboard until the search box is tapped.
    const target = searchable && mode === "popover" ? searchRef.current : listRef.current;
    target?.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open) return;

    // Capture phase, so Escape closes the picker and not the dialog behind it.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      hide();
    };
    document.addEventListener("keydown", onKey, true);

    const onScroll = (e: Event) => {
      if (panelRef.current?.contains(e.target as Node)) return;
      position();
    };
    const onResize = () => hide(false);
    if (mode === "popover") {
      window.addEventListener("scroll", onScroll, true);
    }
    window.addEventListener("resize", onResize);

    // Sheet: the page behind does not scroll.
    const prevOverflow = document.body.style.overflow;
    if (mode === "sheet") document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey, true);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onResize);
      if (mode === "sheet") document.body.style.overflow = prevOverflow;
    };
  }, [open, mode, hide, position]);

  function move(next: number) {
    const clamped = Math.max(0, Math.min(filtered.length - 1, next));
    setActive(clamped);
    requestAnimationFrame(() => reveal(clamped));
  }

  function onPanelKeyDown(e: ReactKeyboardEvent) {
    const inSearch = e.target === searchRef.current;
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        move(active + 1);
        break;
      case "ArrowUp":
        e.preventDefault();
        move(active - 1);
        break;
      case "Home":
        if (inSearch) return;
        e.preventDefault();
        move(0);
        break;
      case "End":
        if (inSearch) return;
        e.preventDefault();
        move(filtered.length - 1);
        break;
      case "Enter":
        e.preventDefault();
        choose(filtered[active]);
        break;
      case " ":
        if (inSearch) return;
        e.preventDefault();
        choose(filtered[active]);
        break;
      case "Tab":
        // The layer is modal: Tab hands focus back to the field.
        e.preventDefault();
        hide();
        break;
    }
  }

  function onTriggerKeyDown(e: ReactKeyboardEvent) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      show();
    }
  }

  const activeId = filtered.length ? optionId(active) : undefined;

  const trigger = (
    <button
      ref={triggerRef}
      type="button"
      id={id}
      role="combobox"
      aria-haspopup="listbox"
      aria-expanded={open}
      aria-controls={listId}
      aria-labelledby={labelId ? `${labelId} ${valueId}` : undefined}
      aria-label={labelId ? undefined : title}
      aria-describedby={describedBy}
      aria-invalid={invalid || undefined}
      className={variant === "code" ? s.phoneCode : s.select}
      onClick={() => (open ? hide() : show())}
      onKeyDown={onTriggerKeyDown}
    >
      {variant === "code" ? (
        <span id={valueId}>{selected ? (renderValue ? renderValue(selected) : selected.label) : placeholder}</span>
      ) : (
        <>
          <span id={valueId} className={selected ? s.selectValue : `${s.selectValue} ${s.selectPlaceholder}`}>
            {selected ? (renderValue ? renderValue(selected) : selected.label) : placeholder}
          </span>
        </>
      )}
      <ChevronDown aria-hidden />
    </button>
  );

  const layer = open ? (
    <div className={s.layer} data-mode={mode} data-form-layer data-lenis-prevent>
      <div className={s.layerScrim} onClick={() => hide()} aria-hidden />
      <div
        ref={panelRef}
        className={s.panel}
        data-search={searchable}
        style={mode === "popover" ? place : undefined}
        role="dialog"
        aria-label={title}
        onKeyDown={onPanelKeyDown}
      >
        <div className={s.panelHead}>
          <p className={s.panelTitle}>{title}</p>
          <button type="button" className={s.iconBtn} onClick={() => hide()} aria-label={`Close ${title.toLowerCase()}`}>
            <X aria-hidden />
          </button>
        </div>

        {searchable && (
          <div className={s.search}>
            <Search aria-hidden />
            <input
              ref={searchRef}
              type="search"
              inputMode="search"
              enterKeyHint="search"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              aria-controls={listId}
              aria-activedescendant={activeId}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
                if (listRef.current) listRef.current.scrollTop = 0;
              }}
            />
          </div>
        )}

        <ul
          ref={listRef}
          id={listId}
          className={s.list}
          role="listbox"
          tabIndex={-1}
          aria-label={title}
          aria-activedescendant={activeId}
        >
          {filtered.map((o, i) => (
            <li
              key={o.value}
              id={optionId(i)}
              role="option"
              aria-selected={o.value === value}
              data-active={i === active}
              className={s.option}
              onPointerMove={() => {
                if (i !== active) setActive(i);
              }}
              onClick={() => choose(o)}
            >
              {o.code && <span className={s.optionCode}>{o.code}</span>}
              <span className={s.optionLabel}>{o.label}</span>
              {o.meta && <span className={s.optionMeta}>{o.meta}</span>}
              {o.value === value && <Check aria-hidden />}
            </li>
          ))}
          {filtered.length === 0 && (
            <li className={s.empty} role="presentation">
              No matches for &ldquo;{query}&rdquo;.
            </li>
          )}
        </ul>
      </div>
    </div>
  ) : null;

  return (
    <>
      {trigger}
      {layer && createPortal(layer, document.body)}
    </>
  );
}
