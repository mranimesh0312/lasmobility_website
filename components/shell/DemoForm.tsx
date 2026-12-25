"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import Button from "@/components/ui/Button";
import { SelectField, TextField } from "@/components/ui/Field";
import Icon from "@/components/ui/Icon";
import { COMPANY } from "@/data/company";
import s from "./DemoForm.module.css";

export const FLEET_OPTIONS = [
  { value: "1-5", label: "1 to 5 vehicles" },
  { value: "6-25", label: "6 to 25 vehicles" },
  { value: "26-100", label: "26 to 100 vehicles" },
  { value: "101-500", label: "101 to 500 vehicles" },
  { value: "500+", label: "More than 500 vehicles" },
  { value: "not-sure", label: "Not sure yet" },
];

type FieldName = "fullName" | "phone" | "email" | "fleetSize";
type Errors = Partial<Record<FieldName, string>>;
type Status = "idle" | "sending" | "sent" | "failed";

function validate(v: Record<FieldName, string>): Errors {
  const e: Errors = {};
  if (v.fullName.trim().length < 2) e.fullName = "Enter your name.";
  const digits = v.phone.replace(/\D/g, "");
  if (digits.length < 8 || digits.length > 15) {
    e.phone = "Enter a phone number with its country code, for example +91 98765 43210.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) {
    e.email = "Enter an email address, for example name@company.com.";
  }
  if (!v.fleetSize) e.fleetSize = "Choose a fleet size.";
  return e;
}

function read(form: HTMLFormElement): Record<FieldName, string> {
  const d = new FormData(form);
  return {
    fullName: String(d.get("fullName") ?? ""),
    phone: String(d.get("phone") ?? ""),
    email: String(d.get("email") ?? ""),
    fleetSize: String(d.get("fleetSize") ?? ""),
  };
}

interface DemoFormProps {
  /** Which button or page the request came from; goes into the email. */
  source?: string;
  /** Called after a successful send instead of showing the built-in message. */
  onSent?: () => void;
  /** Prefix for field ids when two forms share a page. */
  idPrefix?: string;
  submitLabel?: string;
}

export default function DemoForm({ source = "", onSent, idPrefix = "demo", submitLabel = "Request a demo" }: DemoFormProps) {
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [failure, setFailure] = useState("");
  const [sentTo, setSentTo] = useState({ phone: "", email: "" });
  const tried = useRef(false);
  const startedAt = useRef(0);
  const doneRef = useRef<HTMLDivElement>(null);
  const failRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  useEffect(() => {
    if (status === "sent") doneRef.current?.focus();
    if (status === "failed") failRef.current?.focus();
  }, [status]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const values = read(form);
    const found = validate(values);
    tried.current = true;
    setErrors(found);
    const first = (Object.keys(found) as FieldName[])[0];
    if (first) {
      (form.elements.namedItem(first) as HTMLElement | null)?.focus();
      return;
    }

    setStatus("sending");
    setFailure("");
    try {
      const res = await fetch("/api/book-demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          countryDial: "",
          sourceUrl: `${window.location.pathname}${source ? ` (${source})` : ""}`,
          website: String(new FormData(form).get("website") ?? ""),
          elapsedMs: Date.now() - startedAt.current,
        }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setFailure(
          res.status === 429
            ? "Too many requests from this connection. Try again in an hour, or call us."
            : body.error || "We could not send your request."
        );
        setStatus("failed");
        return;
      }
      setSentTo({ phone: values.phone.trim(), email: values.email.trim() });
      setStatus("sent");
      onSent?.();
    } catch {
      setFailure("We could not reach the server. Check your connection and try again.");
      setStatus("failed");
    }
  }

  function onChange(e: FormEvent<HTMLFormElement>) {
    if (tried.current) setErrors(validate(read(e.currentTarget)));
  }

  if (status === "sent" && !onSent) {
    return (
      <div className={s.done} ref={doneRef} tabIndex={-1} role="status">
        <span className={s.doneMark}>
          <Icon name="check" size={28} />
        </span>
        <h3>Request received</h3>
        <p>
          We will reply within one business day, on {sentTo.phone} or {sentTo.email}.
        </p>
        <p className="soft">
          Need an answer sooner? Call <a href={COMPANY.phoneHref}>{COMPANY.phone}</a>.
        </p>
      </div>
    );
  }

  return (
    <form className={s.form} onSubmit={onSubmit} onChange={onChange} noValidate aria-busy={status === "sending"}>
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
        error={errors.fullName}
        disabled={status === "sending"}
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
        error={errors.phone}
        disabled={status === "sending"}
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
        error={errors.email}
        disabled={status === "sending"}
      />
      <SelectField
        id={`${idPrefix}-fleet`}
        name="fleetSize"
        label="Fleet size"
        placeholder="Choose one"
        defaultValue=""
        error={errors.fleetSize}
        disabled={status === "sending"}
      >
        {FLEET_OPTIONS.map((o) => (
          <option key={o.value} value={o.label}>
            {o.label}
          </option>
        ))}
      </SelectField>

      {/* Left empty by people; filled by form-filling scripts. */}
      <div className={s.trap} aria-hidden="true">
        <label>
          Leave this field empty
          <input name="website" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <Button type="submit" icon="arrow-right" loading={status === "sending"} block>
        {status === "sending" ? "Sending" : submitLabel}
      </Button>
      <p className={s.note}>
        We use these details to reply to this request. <Link href="/privacy">Privacy policy</Link>
      </p>
    </form>
  );
}
