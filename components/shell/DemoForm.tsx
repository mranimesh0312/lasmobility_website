"use client";

import Link from "@/components/ui/NavLink";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  DEMO_FIELDS,
  DEMO_LIMITS,
  FLEET_OPTIONS,
  MIN_FILL_MS,
  checkDemoFields,
  type DemoField,
  type DemoFieldErrors,
} from "@/app/api/book-demo/contract";
import Button from "@/components/ui/Button";
import { SelectField, TextField } from "@/components/ui/Field";
import Icon from "@/components/ui/Icon";
import { COMPANY } from "@/data/company";
import s from "./DemoForm.module.css";

/** The fleet sizes live with the API's contract. They stay importable from here. */
export { FLEET_OPTIONS };

/** Where a visitor lands once a request has been accepted. */
const THANKS_PATH = "/thank-you";

/**
 * How long the form waits for the server's answer. A send takes a second or
 * two; past this the visitor is told, instead of watching "Sending" for ever.
 */
const SEND_TIMEOUT_MS = 30_000;

type Status = "idle" | "sending" | "sent" | "failed";

function read(form: HTMLFormElement): Record<DemoField, string> {
  const d = new FormData(form);
  return {
    fullName: String(d.get("fullName") ?? "").trim(),
    phone: String(d.get("phone") ?? "").trim(),
    email: String(d.get("email") ?? "").trim(),
    fleetSize: String(d.get("fleetSize") ?? ""),
  };
}

const pause = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

interface DemoFormProps {
  /** Which button or page the request came from; goes into the email. */
  source?: string;
  /**
   * Called after a successful send. The form then stays on its page and shows
   * its own "Request received" message, instead of going to the thank-you page.
   */
  onSent?: () => void;
  /** Prefix for field ids when two forms share a page. */
  idPrefix?: string;
  submitLabel?: string;
}

export default function DemoForm({ source = "", onSent, idPrefix = "demo", submitLabel = "Request a demo" }: DemoFormProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [errors, setErrors] = useState<DemoFieldErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [failure, setFailure] = useState("");
  const [sentTo, setSentTo] = useState({ phone: "", email: "" });
  const tried = useRef(false);
  const openedAt = useRef(0);
  const warmed = useRef(false);
  const leaving = useRef(false);
  const doneRef = useRef<HTMLDivElement>(null);
  const failRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // A clock that only runs forwards, so a change to the device's time cannot
    // make a slow visitor look like a script.
    openedAt.current = performance.now();
  }, []);

  useEffect(() => {
    if (status === "sent") doneRef.current?.focus();
    if (status === "failed") failRef.current?.focus();
  }, [status]);

  useEffect(() => {
    if (!leaving.current || pathname !== THANKS_PATH) return;
    leaving.current = false;
    // Sent from the "Book a demo" dialog: the thank-you page has arrived behind
    // it. Closing the dialog hands focus back to the button that opened it, and
    // the visitor came for the new page, so focus goes to its content.
    const dialog = doneRef.current?.closest("dialog");
    if (dialog?.open) {
      dialog.close();
      document.getElementById("main")?.focus({ preventScroll: true });
    }
  }, [pathname]);

  /** Shows what is wrong under each field and puts the cursor in the first one. */
  function showErrors(form: HTMLFormElement, found: DemoFieldErrors) {
    setErrors(found);
    const first = DEMO_FIELDS.find((name) => found[name]);
    if (first) (form.elements.namedItem(first) as HTMLElement | null)?.focus();
    return Boolean(first);
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    const form = e.currentTarget;
    const values = read(form);
    const trap = String(new FormData(form).get("website") ?? "");
    tried.current = true;
    if (showErrors(form, checkDemoFields(values))) return;

    setStatus("sending");
    setFailure("");
    let timedOut = false;
    try {
      // The API treats a form sent within three seconds of opening as a
      // script. Someone that quick (saved details, one tap) waits out the
      // remainder here, so a person using this form is never dropped.
      const early = MIN_FILL_MS + 250 - (performance.now() - openedAt.current);
      if (early > 0) await pause(early);

      // A request that gets no answer is given up, so the form never hangs.
      const giveUp = new AbortController();
      const timer = window.setTimeout(() => {
        timedOut = true;
        giveUp.abort();
      }, SEND_TIMEOUT_MS);
      let res: Response;
      let body: { error?: string; fields?: DemoFieldErrors };
      try {
        res = await fetch("/api/book-demo", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...values,
            sourceUrl: `${window.location.pathname}${source ? ` (${source})` : ""}`,
            website: trap,
            elapsedMs: Math.round(performance.now() - openedAt.current),
          }),
          signal: giveUp.signal,
        });
        body = (await res.json().catch(() => ({}))) as { error?: string; fields?: DemoFieldErrors };
      } finally {
        window.clearTimeout(timer);
      }

      if (res.status === 422 && body.fields && Object.keys(body.fields).length > 0) {
        // The server found something this page did not. Same place, same words.
        setStatus("idle");
        // The fields are disabled while sending; they take focus once enabled again.
        window.requestAnimationFrame(() => showErrors(form, body.fields ?? {}));
        return;
      }
      if (!res.ok) {
        setFailure(
          res.status === 429
            ? "Too many requests from this connection. Try again in an hour."
            : "We could not send your request."
        );
        setStatus("failed");
        return;
      }

      setSentTo({ phone: values.phone, email: values.email });
      setStatus("sent");
      if (onSent) {
        onSent();
      } else if (pathname !== THANKS_PATH) {
        // The message below shows while the thank-you page loads, and stays if it cannot.
        leaving.current = true;
        router.push(THANKS_PATH);
      }
    } catch {
      setFailure(
        timedOut
          ? "No answer came back in time, so we cannot tell if your request arrived."
          : "We could not reach the server. Check your connection and try again."
      );
      setStatus("failed");
    }
  }

  function onChange(e: FormEvent<HTMLFormElement>) {
    if (tried.current) setErrors(checkDemoFields(read(e.currentTarget)));
  }

  /** Fetches the thank-you page ahead of time, once someone starts on the form. */
  function onFocus() {
    if (warmed.current || onSent) return;
    warmed.current = true;
    router.prefetch(THANKS_PATH);
  }

  if (status === "sent") {
    return (
      <div className={s.done} ref={doneRef} tabIndex={-1} role="status">
        <span className={s.doneMark}>
          <Icon name="check" size={28} />
        </span>
        <h3>Request received</h3>
        <p>
          We will call or email you back, on {sentTo.phone} or {sentTo.email}.
        </p>
        <p className="soft">
          Need an answer sooner? Call <a href={COMPANY.phoneHref}>{COMPANY.phone}</a>.
        </p>
      </div>
    );
  }

  const sending = status === "sending";

  return (
    <form
      className={s.form}
      method="post"
      onSubmit={onSubmit}
      onChange={onChange}
      onFocus={onFocus}
      noValidate
      aria-busy={sending}
    >
      {status === "failed" ? (
        <div className={s.fail} role="alert" ref={failRef} tabIndex={-1}>
          <Icon name="alert" size={22} />
          <div>
            <p className={s.failTitle}>{failure}</p>
            <p>
              Your details are still in the form. You can also call <a href={COMPANY.phoneHref}>{COMPANY.phone}</a> or email{" "}
              <a href={COMPANY.emailHref}>{COMPANY.email}</a>.
            </p>
          </div>
        </div>
      ) : null}

      <TextField
        id={`${idPrefix}-name`}
        name="fullName"
        label="Name"
        autoComplete="name"
        maxLength={DEMO_LIMITS.nameMax}
        error={errors.fullName}
        disabled={sending}
      />
      <TextField
        id={`${idPrefix}-phone`}
        name="phone"
        type="tel"
        inputMode="tel"
        label="Phone"
        hint="With country code."
        placeholder="+91"
        autoComplete="tel"
        maxLength={DEMO_LIMITS.phoneMax}
        error={errors.phone}
        disabled={sending}
      />
      <TextField
        id={`${idPrefix}-email`}
        name="email"
        type="email"
        inputMode="email"
        label="Work email"
        autoComplete="email"
        autoCapitalize="none"
        spellCheck={false}
        maxLength={DEMO_LIMITS.emailMax}
        error={errors.email}
        disabled={sending}
      />
      <SelectField
        id={`${idPrefix}-fleet`}
        name="fleetSize"
        label="Fleet size"
        placeholder="Choose one"
        defaultValue=""
        error={errors.fleetSize}
        disabled={sending}
      >
        {FLEET_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </SelectField>

      {/* Spam trap. People cannot see or reach this field, so it stays empty;
          a script that fills in every field gives itself away. The attributes
          keep browsers and password managers from filling it for a real person. */}
      <div className={s.trap} aria-hidden="true">
        <label>
          Leave this field empty
          <input name="website" type="text" tabIndex={-1} autoComplete="off" data-1p-ignore data-lpignore="true" data-form-type="other" />
        </label>
      </div>

      <Button type="submit" icon="arrow-right" loading={sending} block>
        {sending ? "Sending" : submitLabel}
      </Button>
      <p className="visually-hidden" role="status">
        {sending ? "Sending your request." : ""}
      </p>
      <p className={s.note}>
        We use these details to reply to this request. <Link href="/privacy">Privacy policy</Link>
      </p>
    </form>
  );
}
