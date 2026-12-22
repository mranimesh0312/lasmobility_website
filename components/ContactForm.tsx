"use client";

import { useEffect, useRef } from "react";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import DemoRequestFields from "@/components/forms/DemoRequestFields";
import { useDemoRequest } from "@/components/forms/useDemoRequest";
import { COMPANY } from "@/data/company";
import s from "@/components/forms/Form.module.scss";

const ID = "contact";

/**
 * Demo request on the contact page. Posts to /api/book-demo (the same
 * endpoint as the Book-a-demo dialog) and only confirms once it succeeds.
 */
export default function ContactForm() {
  const { form, errors, status, submitError, set, submit, reset } = useDemoRequest({ idPrefix: ID });
  const doneRef = useRef<HTMLDivElement>(null);
  const alertRef = useRef<HTMLDivElement>(null);

  // Hand focus to the confirmation so it is read out and scrolled into view.
  useEffect(() => {
    if (status === "success") doneRef.current?.focus();
  }, [status]);

  useEffect(() => {
    if (submitError) alertRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [submitError]);

  if (status === "success") {
    const firstName = form.fullName.trim().split(/\s+/)[0];
    return (
      <div ref={doneRef} className={s.done} tabIndex={-1} role="status">
        <span className={s.doneMark}>
          <Check aria-hidden />
        </span>
        <p className={s.kicker}>Request received</p>
        <h2>Thank you{firstName ? `, ${firstName}` : ""}.</h2>
        <p>
          Your demo request is with our team. We will reply to <strong>{form.email}</strong> within one business day to
          arrange a walkthrough.
        </p>
        <ol className={s.steps}>
          <li>We review your fleet size and business type.</li>
          <li>We agree a time for the walkthrough.</li>
          <li>You see live tracking, alerts and analytics for an operation like yours.</li>
        </ol>
        <button type="button" className={s.ghost} onClick={reset}>
          Send another request
        </button>
      </div>
    );
  }

  const loading = status === "loading";

  return (
    <form className={s.form} aria-label="Demo request" noValidate onSubmit={submit}>
      <DemoRequestFields
        idPrefix={ID}
        form={form}
        errors={errors}
        set={set}
        messagePlaceholder="Operating model, what you would like to track, questions for the call."
      />

      {submitError && (
        <div ref={alertRef} className={s.alert} role="alert">
          <b>Your request was not sent.</b>
          <span>
            {submitError}
            {!submitError.includes(COMPANY.email) && (
              <>
                {" "}
                You can also write to <a href={COMPANY.emailHref}>{COMPANY.email}</a>.
              </>
            )}
          </span>
        </div>
      )}

      <div className={s.actions}>
        <button type="submit" className={s.submit} disabled={loading} aria-busy={loading || undefined}>
          {loading ? (
            <>
              <Loader2 className={s.spin} aria-hidden /> Sending
            </>
          ) : (
            <>
              Request demo <ArrowRight aria-hidden />
            </>
          )}
        </button>
        <p className={s.note}>Your data is private and secure.</p>
      </div>
    </form>
  );
}
