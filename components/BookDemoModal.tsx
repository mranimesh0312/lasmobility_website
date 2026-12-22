"use client";

import { useEffect } from "react";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import ThemeLogo from "@/components/ThemeLogo";
import FormDialog, { DialogBody, DialogFooter, dialogFormClass } from "@/components/forms/FormDialog";
import DemoRequestFields from "@/components/forms/DemoRequestFields";
import { useDemoRequest } from "@/components/forms/useDemoRequest";
import { useBookDemo } from "@/context/BookDemoContext";
import { COMPANY } from "@/data/company";
import s from "@/components/forms/Form.module.scss";

const ID = "demo";

const EXPECT = [
  "Live walkthrough of features relevant to your fleet",
  "Answers to your specific operational questions",
  "Pricing and onboarding guidance",
  "No sales pressure",
];

/**
 * The site-wide "Book a demo" dialog (opened through BookDemoContext).
 * Phones: a full-height sheet with the submit button fixed at the bottom.
 * Desktop: a centred dialog with what to expect alongside the form.
 */
export default function BookDemoModal() {
  const { isOpen, close, source } = useBookDemo();

  // Outcome is shown in the dialog itself (confirmation view, or an alert
  // above the submit button), where a toast would cover the footer.
  const { form, errors, status, submitError, set, submit, reset } = useDemoRequest({ idPrefix: ID, source });

  // A fresh form every time the dialog opens.
  useEffect(() => {
    if (isOpen) reset();
  }, [isOpen, reset]);

  const loading = status === "loading";
  const success = status === "success";

  const aside = (
    <>
      <div>
        <ThemeLogo width={160} height={36} className="h-8 w-auto" forceDark />
        <p className={s.asideKicker}>30-minute demo</p>
        <h3>See LAS Mobility in action, built around your fleet.</h3>
        <p className={s.asideLead}>
          A personalised demo with a fleet intelligence specialist, at no cost or commitment.
        </p>
      </div>
      <ul className={s.asideList}>
        {EXPECT.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <div className={s.asideFoot}>
        <p>Prefer to talk first?</p>
        <a href={COMPANY.phoneHref}>{COMPANY.phone}</a>
        <a href={COMPANY.emailHref}>{COMPANY.email}</a>
      </div>
    </>
  );

  return (
    <FormDialog
      open={isOpen}
      onClose={close}
      kicker="Book a demo"
      title={success ? "Request received" : "Book a free demo"}
      subtitle={success ? undefined : "Fill in the details and we will handle the rest."}
      aside={aside}
      lockScroll={false}
    >
      {success ? (
        <>
          <DialogBody>
            <div className={s.done} role="status">
              <span className={s.doneMark}>
                <Check aria-hidden />
              </span>
              <h3>Thanks, {form.fullName.trim().split(/\s+/)[0]}.</h3>
              <p>
                We&apos;ve sent a confirmation to <strong>{form.email}</strong>. Our team will reach out within one
                business day to confirm your demo.
              </p>
              <ol className={s.steps}>
                <li>Check your inbox for the confirmation email.</li>
                <li>We review your fleet size and business type.</li>
                <li>We agree a time for the walkthrough.</li>
              </ol>
            </div>
          </DialogBody>
          <DialogFooter>
            <button type="button" className={s.submit} onClick={close}>
              Done
            </button>
          </DialogFooter>
        </>
      ) : (
        <form className={dialogFormClass} onSubmit={submit} noValidate aria-label="Book a demo">
          <DialogBody>
            <div className={s.form}>
              <DemoRequestFields
                idPrefix={ID}
                form={form}
                errors={errors}
                set={set}
                schedule
                messagePlaceholder="Your fleet, key challenges, or anything you would like covered in the demo."
              />
            </div>
          </DialogBody>
          <DialogFooter>
            {submitError && (
              <div className={s.alert} role="alert">
                <b>Your request was not sent.</b>
                <span>{submitError}</span>
              </div>
            )}
            <button type="submit" className={s.submit} disabled={loading} aria-busy={loading || undefined}>
              {loading ? (
                <>
                  <Loader2 className={s.spin} aria-hidden /> Sending
                </>
              ) : (
                <>
                  Book my free demo <ArrowRight aria-hidden />
                </>
              )}
            </button>
            <p className={s.note}>Your data is private and secure. We&apos;ll respond within one business day.</p>
          </DialogFooter>
        </form>
      )}
    </FormDialog>
  );
}
