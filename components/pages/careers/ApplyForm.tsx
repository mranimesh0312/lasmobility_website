"use client";

import Link from "@/components/ui/NavLink";
import { useEffect, useRef, useState, type FormEvent } from "react";
import Button from "@/components/ui/Button";
import { SelectField, TextAreaField, TextField } from "@/components/ui/Field";
import Icon from "@/components/ui/Icon";
import { COMPANY } from "@/data/company";
import { useApply } from "./ApplyContext";
import { APPLY_SHEET_ID, COVER_LETTER_MAX, RESUME, ROLES, TEAMS, roleById, roleByTitle } from "./roles";
import s from "./ApplyForm.module.css";

/** The id of the Role field: "Apply for this role" on the board sends the keyboard here. */
const ROLE_FIELD_ID = "apply-role";

/**
 * How long the form waits for the server's answer. A resume of 5 MB on a slow
 * phone connection needs time; past this the applicant is told, instead of
 * watching "Sending" for ever.
 */
const SEND_TIMEOUT_MS = 120_000;

type Status = "idle" | "sending" | "sent" | "failed";

/** The fields that can be wrong, in the order they stand on screen: the first one in error takes the focus. */
const CHECKED = ["jobTitle", "fullName", "email", "phone", "resume"] as const;
type Checked = (typeof CHECKED)[number];
type Errors = Partial<Record<Checked, string>>;

interface Values {
  jobTitle: string;
  fullName: string;
  email: string;
  phone: string;
  linkedin: string;
  portfolio: string;
  coverLetter: string;
  file: File | null;
}

/** The same test /api/apply runs on the address. */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const megabytes = (bytes: number) => (bytes / 1024 / 1024).toFixed(1);

/**
 * The resume as the API will accept it, or nothing when it is not a PDF, DOC
 * or DOCX. The API decides by the type the browser gives the file. A browser
 * that knows no type for a .pdf, .doc or .docx sends none, so the type is then
 * filled in from the file's ending.
 */
function accepted(file: File): File | null {
  if (Object.values(RESUME.types).includes(file.type)) return file;
  const ending = file.name.includes(".") ? file.name.slice(file.name.lastIndexOf(".") + 1).toLowerCase() : "";
  const byName = RESUME.types[ending];
  if (byName && (file.type === "" || file.type === "application/octet-stream")) {
    return new File([file], file.name, { type: byName, lastModified: file.lastModified });
  }
  return null;
}

function resumeProblem(file: File | null): string | undefined {
  if (!file) return "Attach your resume as a PDF, DOC or DOCX file.";
  if (!accepted(file)) return "This file is not a PDF, DOC or DOCX. Choose your resume in one of those formats.";
  if (file.size > RESUME.maxBytes) return `This file is ${megabytes(file.size)} MB. The limit is 5 MB, so choose a smaller file.`;
  if (file.size === 0) return "This file is empty. Choose the file that holds your resume.";
  return undefined;
}

/** The checks /api/apply makes, made here first so the applicant hears at once. */
function check(v: Values): Errors {
  const e: Errors = {};
  if (!v.jobTitle) e.jobTitle = "Choose the role you are applying for.";
  if (v.fullName.length < 2) e.fullName = "Enter your full name.";
  if (!EMAIL.test(v.email)) e.email = "Enter an email address, for example name@example.com.";
  const digits = v.phone.replace(/\D/g, "").length;
  if (!/^(\+|00)/.test(v.phone) || digits < 7 || digits > 15) {
    e.phone = "Enter your phone number with its country code, for example +91 98765 43210.";
  }
  const resume = resumeProblem(v.file);
  if (resume) e.resume = resume;
  return e;
}

function read(form: HTMLFormElement): Values {
  const d = new FormData(form);
  const text = (name: string) => String(d.get(name) ?? "").trim();
  const input = form.elements.namedItem("resume") as HTMLInputElement | null;
  return {
    jobTitle: text("jobTitle"),
    fullName: text("fullName"),
    email: text("email"),
    phone: text("phone"),
    linkedin: text("linkedin"),
    portfolio: text("portfolio"),
    coverLetter: String(d.get("coverLetter") ?? ""),
    file: input?.files?.[0] ?? null,
  };
}

/** The same complaints, less the one about `name`. */
const without = (errors: Errors, name: string | null): Errors =>
  Object.fromEntries(Object.entries(errors).filter(([key, text]) => key !== name && text)) as Errors;

/** Which field one of the API's own sentences is about. */
function fieldOf(error: string): Checked | null {
  if (/full name/i.test(error)) return "fullName";
  if (/email/i.test(error)) return "email";
  if (/phone/i.test(error)) return "phone";
  if (/job title/i.test(error)) return "jobTitle";
  if (/resume|file|pdf/i.test(error)) return "resume";
  return null;
}

/**
 * The application form. It posts to /api/apply exactly what the old dialog
 * posted: the same eight parts under the same names, the resume as a file.
 */
export default function ApplyForm() {
  const { roleId, setRoleId, asked } = useApply();
  const role = roleById(roleId);

  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [failure, setFailure] = useState("");
  const [sent, setSent] = useState({ title: "", email: "", warning: "" });
  const [coverLength, setCoverLength] = useState(0);
  /** Rises when the Role field should take the keyboard, once the form is on the page. */
  const [call, setCall] = useState(0);

  /** A field the server found fault with: it takes the cursor once the fields can be used again. */
  const [refused, setRefused] = useState<Checked | null>(null);

  const tried = useRef(false);
  /** What the server said about a field. It stays under that field until the field itself is changed. */
  const fromServer = useRef<Errors>({});
  const handled = useRef(0);
  const wantsRole = useRef(false);
  /** What the applicant typed last time, so a second application starts with it. */
  const kept = useRef({ fullName: "", email: "", phone: "", linkedin: "", portfolio: "" });
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);
  const failRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (status === "sent") doneRef.current?.focus();
    if (status === "failed") failRef.current?.focus();
  }, [status]);

  /* The role can also be set from the board, where no field of this form changes: a complaint about the role goes then too. */
  useEffect(() => {
    if (!roleId) return;
    fromServer.current = without(fromServer.current, "jobTitle");
    setErrors((cur) => (cur.jobTitle ? without(cur, "jobTitle") : cur));
  }, [roleId]);

  /* Runs after the page has drawn the fields enabled again: a disabled field cannot take the cursor. */
  useEffect(() => {
    if (!refused || status !== "idle") return;
    (formRef.current?.elements.namedItem(refused) as HTMLElement | null)?.focus();
    setRefused(null);
  }, [refused, status]);

  /* "Apply for this role" was pressed on the board: show the form again if it had been sent, then go to it. */
  useEffect(() => {
    if (asked === handled.current) return;
    handled.current = asked;
    wantsRole.current = true;
    setStatus((cur) => (cur === "sent" ? "idle" : cur));
    setCall((n) => n + 1);
  }, [asked]);

  useEffect(() => {
    if (!wantsRole.current || status === "sent") return;
    wantsRole.current = false;
    // The sheet that holds the form comes to the top of the screen, below the
    // header, and the Role field takes the keyboard without a second scroll.
    document.getElementById(APPLY_SHEET_ID)?.scrollIntoView({ block: "start" });
    document.getElementById(ROLE_FIELD_ID)?.focus({ preventScroll: true });
  }, [call, status]);

  /** Shows what is wrong under each field and puts the cursor in the first one. */
  function showErrors(form: HTMLFormElement, found: Errors) {
    setErrors(found);
    const first = CHECKED.find((name) => found[name]);
    if (first) (form.elements.namedItem(first) as HTMLElement | null)?.focus();
    return Boolean(first);
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    const form = e.currentTarget;
    const v = read(form);
    tried.current = true;
    fromServer.current = {};
    if (showErrors(form, check(v))) return;
    const file = v.file ? accepted(v.file) : null;
    if (!file) return;

    // The same parts, under the same names and in the same order, as the form this one replaces.
    const body = new FormData();
    body.append("fullName", v.fullName);
    body.append("email", v.email);
    body.append("phone", v.phone);
    body.append("linkedin", v.linkedin);
    body.append("portfolio", v.portfolio);
    body.append("coverLetter", v.coverLetter);
    body.append("jobTitle", v.jobTitle);
    body.append("resume", file);

    setStatus("sending");
    setFailure("");
    let timedOut = false;
    try {
      // A request that gets no answer is given up, so the form never hangs.
      const giveUp = new AbortController();
      const timer = window.setTimeout(() => {
        timedOut = true;
        giveUp.abort();
      }, SEND_TIMEOUT_MS);
      let res: Response;
      let answer: { error?: string; warning?: string };
      try {
        res = await fetch("/api/apply", { method: "POST", body, signal: giveUp.signal });
        answer = (await res.json().catch(() => ({}))) as { error?: string; warning?: string };
      } finally {
        window.clearTimeout(timer);
      }

      const about = res.status === 422 && answer.error ? fieldOf(answer.error) : null;
      if (about && answer.error) {
        // The server found something this page did not. Same place, the server's words.
        const found: Errors = {};
        found[about] = answer.error;
        fromServer.current = found;
        setErrors(found);
        setRefused(about);
        setStatus("idle");
        return;
      }
      if (!res.ok) {
        setFailure(
          res.status === 429
            ? "Too many applications from this connection. Try again in an hour."
            : "We could not submit your application."
        );
        setStatus("failed");
        return;
      }

      kept.current = { fullName: v.fullName, email: v.email, phone: v.phone, linkedin: v.linkedin, portfolio: v.portfolio };
      setSent({ title: v.jobTitle, email: v.email, warning: answer.warning ?? "" });
      setCoverLength(0);
      setStatus("sent");
    } catch {
      setFailure(
        timedOut
          ? "No answer came back in time, so we cannot tell if your application arrived."
          : "We could not reach the server. Check your connection and try again."
      );
      setStatus("failed");
    }
  }

  function onChange(e: FormEvent<HTMLFormElement>) {
    const form = e.currentTarget;
    const changed = (e.target as HTMLElement).getAttribute("name");
    if (tried.current) {
      // The server's word on a field is dropped only when that field is changed.
      fromServer.current = without(fromServer.current, changed);
      setErrors({ ...check(read(form)), ...fromServer.current });
      return;
    }
    // Before the first try only the file is checked, as soon as it is picked: the wrong kind or size is worth knowing at once.
    if (changed === "resume") {
      const file = read(form).file;
      setErrors((cur) => ({ ...cur, resume: file ? resumeProblem(file) : undefined }));
    }
  }

  function another() {
    tried.current = false;
    fromServer.current = {};
    setErrors({});
    setRoleId("");
    wantsRole.current = true;
    setStatus("idle");
    setCall((n) => n + 1);
  }

  if (status === "sent") {
    return (
      <div className={s.done} ref={doneRef} tabIndex={-1} role="status">
        <span className={s.doneMark}>
          <Icon name="check" size={28} />
        </span>
        <h4 className={s.doneTitle}>Application received</h4>
        <p>
          We have your application for <strong>{sent.title}</strong>.{" "}
          {sent.warning ? null : <>An acknowledgement is on its way to {sent.email}.</>}
        </p>
        {sent.warning ? (
          <p className={s.held}>
            <span className="tag" data-kind="warn">
              Test server
            </span>{" "}
            {sent.warning}
          </p>
        ) : null}
        <p className="soft">Our team will review your profile. If your experience matches the role requirements, we will get back to you.</p>
        <Button variant="secondary" size="sm" onClick={another}>
          Apply for another role
        </Button>
      </div>
    );
  }

  const sending = status === "sending";

  return (
    <form
      ref={formRef}
      className={s.form}
      method="post"
      encType="multipart/form-data"
      onSubmit={onSubmit}
      onChange={onChange}
      noValidate
      aria-busy={sending}
      aria-labelledby="apply-form-title"
    >
      {status === "failed" ? (
        <div className={s.fail} role="alert" ref={failRef} tabIndex={-1}>
          <Icon name="alert" size={22} />
          <div>
            <p className={s.failTitle}>{failure}</p>
            <p>
              Your details are still in the form. You can also email your resume to <a href={COMPANY.emailHref}>{COMPANY.email}</a>.
            </p>
          </div>
        </div>
      ) : null}

      <div className={s.fields}>
        <div className={`${s.full} ${s.roleCell}`}>
          <SelectField
            id={ROLE_FIELD_ID}
            name="jobTitle"
            label="Role"
            placeholder="Choose a role"
            value={role?.title ?? ""}
            onChange={(e) => setRoleId(roleByTitle(e.target.value)?.id ?? "")}
            error={errors.jobTitle}
            disabled={sending}
          >
            {TEAMS.map((team) => (
              <optgroup key={team.id} label={team.name}>
                {ROLES.filter((r) => r.team === team.id).map((r) => (
                  <option key={r.id} value={r.title}>
                    {r.title}
                  </option>
                ))}
              </optgroup>
            ))}
          </SelectField>
          {role ? (
            <p className={s.back}>
              {role.location}, {role.type.toLowerCase()}. <a href={`#role-${role.id}`}>Read this role again</a>
            </p>
          ) : null}
        </div>

        <TextField
          id="apply-name"
          name="fullName"
          label="Full name"
          autoComplete="name"
          maxLength={100}
          defaultValue={kept.current.fullName}
          error={errors.fullName}
          disabled={sending}
        />
        <TextField
          id="apply-email"
          name="email"
          type="email"
          inputMode="email"
          label="Email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={254}
          defaultValue={kept.current.email}
          error={errors.email}
          disabled={sending}
        />
        <TextField
          id="apply-phone"
          name="phone"
          type="tel"
          inputMode="tel"
          label="Phone"
          hint="With country code."
          placeholder="+91"
          autoComplete="tel"
          maxLength={32}
          defaultValue={kept.current.phone}
          error={errors.phone}
          disabled={sending}
        />
        <TextField
          id="apply-resume"
          name="resume"
          type="file"
          accept={RESUME.accept}
          label="Resume"
          hint="PDF, DOC or DOCX, up to 5 MB."
          className={s.file}
          error={errors.resume}
          disabled={sending}
        />
        <TextField
          id="apply-linkedin"
          name="linkedin"
          type="url"
          inputMode="url"
          label="LinkedIn profile"
          optional
          autoComplete="url"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={300}
          defaultValue={kept.current.linkedin}
          disabled={sending}
        />
        <TextField
          id="apply-portfolio"
          name="portfolio"
          type="url"
          inputMode="url"
          label="Portfolio or website"
          optional
          autoComplete="url"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={300}
          defaultValue={kept.current.portfolio}
          disabled={sending}
        />
        <div className={`${s.full} ${s.cover}`}>
          <TextAreaField
            id="apply-cover"
            name="coverLetter"
            label="Cover letter"
            optional
            hint={`Up to ${COVER_LETTER_MAX} characters.`}
            rows={5}
            maxLength={COVER_LETTER_MAX}
            onChange={(e) => setCoverLength(e.target.value.length)}
            onFocus={(e) => {
              // A browser brings only the line with the cursor into view. The whole box is brought up, clear of the
              // phone bar: at once, and again after the browser has made its own move.
              const box = e.currentTarget;
              box.scrollIntoView({ block: "nearest" });
              window.requestAnimationFrame(() => box.scrollIntoView({ block: "nearest" }));
            }}
            disabled={sending}
          />
          <p className={`${s.counter} num`} aria-hidden="true">
            {coverLength} of {COVER_LETTER_MAX}
          </p>
        </div>
      </div>

      <div className={s.send}>
        <Button type="submit" icon="arrow-right" loading={sending} className={s.sendButton}>
          {sending ? "Sending" : "Send application"}
        </Button>
        <p className={s.note}>
          Your details and your resume are emailed to the hiring team at {COMPANY.brand}. <Link href="/privacy">Privacy policy</Link>
        </p>
      </div>
      <p className="visually-hidden" role="status">
        {sending ? "Sending your application." : ""}
      </p>
    </form>
  );
}
