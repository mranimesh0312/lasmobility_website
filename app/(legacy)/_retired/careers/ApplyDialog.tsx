"use client";

import { useCallback, useState } from "react";
import { ArrowRight, Check, FileText, Loader2, Upload, X } from "lucide-react";
import EmailInput from "@/components/EmailInput";
import Field from "@/components/forms/Field";
import FormDialog, { DialogBody, DialogFooter, dialogFormClass } from "@/components/forms/FormDialog";
import PhoneField from "@/components/forms/PhoneField";
import { countryByCode, DEFAULT_COUNTRY_CODE } from "@/components/forms/formData";
import { COMPANY } from "@/data/company";
import s from "@/components/forms/Form.module.scss";

export interface ApplyJob {
  title: string;
  location: string;
  type: string;
}

const ACCEPTED_MIME = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];
const ACCEPT_ATTR = `.pdf,.doc,.docx,${ACCEPTED_MIME.join(",")}`;
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const COVER_MAX = 500;
const FAILED = `We could not submit your application right now. Please try again or contact ${COMPANY.email}.`;

type ErrorKey = "fullName" | "email" | "phone" | "resume";
const ORDER: ErrorKey[] = ["fullName", "email", "phone", "resume"];
const fid = (key: string) => `apply-${key}`;

function formatSize(bytes: number) {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

/** Job application: a full-height sheet on phones, a centred dialog on desktop. */
export default function ApplyDialog({ job, onClose }: { job: ApplyJob; onClose: () => void }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState(DEFAULT_COUNTRY_CODE);
  const [phone, setPhone] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [portfolio, setPortfolio] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<ErrorKey, string>>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "success">("idle");

  const clear = useCallback((key: ErrorKey) => {
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }, []);

  const selectFile = useCallback((picked: File | undefined) => {
    setDragging(false);
    if (!picked) return;
    let problem: string | null = null;
    if (!ACCEPTED_MIME.includes(picked.type)) problem = "Only PDF, DOC, and DOCX files are accepted.";
    else if (picked.size > MAX_FILE_BYTES)
      problem = `File is too large (${(picked.size / 1024 / 1024).toFixed(1)} MB). Maximum 5 MB.`;
    setFile(problem ? null : picked);
    setErrors((prev) => {
      const next = { ...prev };
      if (problem) next.resume = problem;
      else delete next.resume;
      return next;
    });
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (status === "loading") return;

    const found: Partial<Record<ErrorKey, string>> = {};
    if (fullName.trim().length < 2) found.fullName = "Full name must be at least 2 characters.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) found.email = "Please enter a valid email address.";
    if (phone.replace(/\D/g, "").length < 6) found.phone = "Please enter a valid phone number.";
    if (!file) found.resume = errors.resume ?? "Please upload your resume.";
    if (Object.keys(found).length || !file) {
      setErrors(found);
      const first = ORDER.find((key) => found[key]);
      if (first) document.getElementById(fid(first))?.focus();
      return;
    }

    setStatus("loading");
    setSubmitError(null);
    const fd = new FormData();
    fd.append("fullName", fullName.trim());
    fd.append("email", email.trim());
    fd.append("phone", `${countryByCode(country).dial} ${phone}`.trim());
    fd.append("linkedin", linkedin.trim());
    fd.append("portfolio", portfolio.trim());
    fd.append("coverLetter", coverLetter);
    fd.append("jobTitle", job.title);
    fd.append("resume", file);

    try {
      const res = await fetch("/api/apply", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error ?? FAILED);
      setStatus("success");
    } catch (err) {
      const message = err instanceof Error && !(err instanceof TypeError) ? err.message : FAILED;
      // Shown above the submit button; a toast would sit behind this dialog.
      setSubmitError(message);
      setStatus("idle");
    }
  }

  const loading = status === "loading";

  return (
    <FormDialog
      open
      onClose={onClose}
      kicker={status === "success" ? "Application sent" : "Apply"}
      title={job.title}
      subtitle={`${job.location} · ${job.type}`}
    >
      {status === "success" ? (
        <>
          <DialogBody>
            <div className={s.done} role="status">
              <span className={s.doneMark}>
                <Check aria-hidden />
              </span>
              <h3>Application received.</h3>
              <p>Thank you for applying. We have received your application and will get back to you shortly.</p>
              <p>A confirmation has been sent to your email address.</p>
            </div>
          </DialogBody>
          <DialogFooter>
            <button type="button" className={s.submit} onClick={onClose}>
              Close
            </button>
          </DialogFooter>
        </>
      ) : (
        <form className={dialogFormClass} onSubmit={onSubmit} noValidate aria-label={`Apply for ${job.title}`}>
          <DialogBody>
            <div className={s.form}>
              <div className={s.group} role="group" aria-labelledby="apply-g1">
                <p className={s.legend} id="apply-g1">
                  <b>01</b> About you
                </p>
                <div className={s.grid}>
                  <Field id={fid("fullName")} label="Full name" error={errors.fullName} className={s.span2}>
                    {(control) => (
                      <input
                        {...control}
                        className={s.control}
                        type="text"
                        name="name"
                        autoComplete="name"
                        autoCapitalize="words"
                        enterKeyHint="next"
                        placeholder="Your full name"
                        required
                        data-autofocus
                        value={fullName}
                        onChange={(e) => {
                          setFullName(e.target.value);
                          clear("fullName");
                        }}
                      />
                    )}
                  </Field>

                  <Field id={fid("email")} label="Email" error={errors.email}>
                    {(control) => (
                      <EmailInput
                        id={control.id}
                        name="email"
                        aria-describedby={control["aria-describedby"]}
                        aria-invalid={control["aria-invalid"]}
                        placeholder="you@example.com"
                        required
                        value={email}
                        onChange={(v) => {
                          setEmail(v);
                          clear("email");
                        }}
                      />
                    )}
                  </Field>

                  <Field id={fid("phone")} label="Phone" error={errors.phone}>
                    {(control) => (
                      <PhoneField
                        id={control.id}
                        describedBy={control["aria-describedby"]}
                        invalid={control["aria-invalid"]}
                        required
                        country={country}
                        onCountryChange={setCountry}
                        value={phone}
                        onChange={(v) => {
                          setPhone(v);
                          clear("phone");
                        }}
                      />
                    )}
                  </Field>
                </div>
              </div>

              <div className={s.group} role="group" aria-labelledby="apply-g2">
                <p className={s.legend} id="apply-g2">
                  <b>02</b> Your work
                </p>

                <Field
                  id={fid("resume")}
                  label="Resume / CV"
                  error={errors.resume}
                  hint="PDF, DOC or DOCX, up to 5 MB."
                >
                  {(control) => (
                    <div
                      className={s.upload}
                      data-dragging={dragging || undefined}
                      data-filled={file ? true : undefined}
                      data-invalid={errors.resume ? true : undefined}
                      onDragEnter={() => setDragging(true)}
                      onDragLeave={() => setDragging(false)}
                      onDrop={() => setDragging(false)}
                    >
                      {file ? <FileText aria-hidden /> : <Upload aria-hidden />}
                      <span className={s.uploadText}>
                        {file ? (
                          <>
                            <b>{file.name}</b>
                            <span>{formatSize(file.size)} · choose another to replace</span>
                          </>
                        ) : (
                          <>
                            <b>
                              <u>Choose a file</u>
                            </b>
                            <span>or drop it here</span>
                          </>
                        )}
                      </span>
                      <input
                        {...control}
                        type="file"
                        accept={ACCEPT_ATTR}
                        aria-required="true"
                        onChange={(e) => {
                          selectFile(e.target.files?.[0]);
                          e.target.value = "";
                        }}
                      />
                      {file && (
                        <button
                          type="button"
                          className={`${s.iconBtn} ${s.uploadClear}`}
                          onClick={() => setFile(null)}
                          aria-label={`Remove ${file.name}`}
                        >
                          <X aria-hidden />
                        </button>
                      )}
                    </div>
                  )}
                </Field>

                <div className={s.grid}>
                  <Field id={fid("linkedin")} label="LinkedIn profile" optional>
                    {(control) => (
                      <input
                        {...control}
                        className={s.control}
                        type="url"
                        inputMode="url"
                        autoComplete="url"
                        autoCapitalize="none"
                        autoCorrect="off"
                        spellCheck={false}
                        enterKeyHint="next"
                        placeholder="linkedin.com/in/yourname"
                        value={linkedin}
                        onChange={(e) => setLinkedin(e.target.value)}
                      />
                    )}
                  </Field>

                  <Field id={fid("portfolio")} label="Portfolio or website" optional>
                    {(control) => (
                      <input
                        {...control}
                        className={s.control}
                        type="url"
                        inputMode="url"
                        autoComplete="url"
                        autoCapitalize="none"
                        autoCorrect="off"
                        spellCheck={false}
                        enterKeyHint="next"
                        placeholder="yoursite.com"
                        value={portfolio}
                        onChange={(e) => setPortfolio(e.target.value)}
                      />
                    )}
                  </Field>
                </div>

                <Field
                  id={fid("coverLetter")}
                  label="Cover letter"
                  optional
                  aside={
                    <span className={s.counter} aria-hidden>
                      {coverLetter.length}/{COVER_MAX}
                    </span>
                  }
                >
                  {(control) => (
                    <textarea
                      {...control}
                      className={s.textarea}
                      rows={4}
                      maxLength={COVER_MAX}
                      placeholder="Why this role, and what makes you a good fit."
                      value={coverLetter}
                      onChange={(e) => setCoverLetter(e.target.value.slice(0, COVER_MAX))}
                    />
                  )}
                </Field>
              </div>

            </div>
          </DialogBody>
          <DialogFooter>
            {submitError && (
              <div className={s.alert} role="alert">
                <b>Your application was not sent.</b>
                <span>{submitError}</span>
              </div>
            )}
            <button type="submit" className={s.submit} disabled={loading} aria-busy={loading || undefined}>
              {loading ? (
                <>
                  <Loader2 className={s.spin} aria-hidden /> Submitting
                </>
              ) : (
                <>
                  Submit application <ArrowRight aria-hidden />
                </>
              )}
            </button>
            <p className={s.note}>Name, email, phone and resume are required.</p>
          </DialogFooter>
        </form>
      )}
    </FormDialog>
  );
}
