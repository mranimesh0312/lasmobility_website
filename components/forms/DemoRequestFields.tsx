"use client";

import Field, { labelIdFor } from "./Field";
import Picker from "./Picker";
import type { PickerOption } from "./Picker";
import PhoneField from "./PhoneField";
import EmailInput from "@/components/EmailInput";
import { BUSINESS_TYPES, FLEET_SIZES } from "./formData";
import { demoFieldId } from "./useDemoRequest";
import type { DemoErrors, DemoForm } from "./useDemoRequest";
import s from "./Form.module.scss";

const FLEET_OPTIONS: PickerOption[] = FLEET_SIZES.map((f) => ({ value: f.value, label: f.label, meta: f.sub }));
const BUSINESS_OPTIONS: PickerOption[] = BUSINESS_TYPES.map((b) => ({ value: b, label: b }));

function todayStr() {
  return new Date().toISOString().split("T")[0];
}

interface Props {
  idPrefix: string;
  form: DemoForm;
  errors: DemoErrors;
  set: (key: keyof DemoForm, value: string) => void;
  /** Adds the preferred date and time (the Book-a-demo dialog). */
  schedule?: boolean;
  messagePlaceholder?: string;
}

/** The demo request fields, grouped and numbered. One column on phones. */
export default function DemoRequestFields({ idPrefix, form, errors, set, schedule = false, messagePlaceholder }: Props) {
  const id = (key: keyof DemoForm) => demoFieldId(idPrefix, key);
  const lastStep = schedule ? "04" : "03";

  return (
    <>
      {/* Honeypot */}
      <input
        className={s.trap}
        name="website"
        type="text"
        tabIndex={-1}
        aria-hidden="true"
        autoComplete="off"
        value={form.website}
        onChange={(e) => set("website", e.target.value)}
      />

      <div className={s.group} role="group" aria-labelledby={`${idPrefix}-g1`}>
        <p className={s.legend} id={`${idPrefix}-g1`}>
          <b>01</b> Your details
        </p>
        <div className={s.grid}>
          <Field id={id("fullName")} label="Full name" error={errors.fullName}>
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
                value={form.fullName}
                onChange={(e) => set("fullName", e.target.value)}
              />
            )}
          </Field>

          <Field id={id("companyName")} label="Company" error={errors.companyName}>
            {(control) => (
              <input
                {...control}
                className={s.control}
                type="text"
                name="organization"
                autoComplete="organization"
                enterKeyHint="next"
                placeholder="Company name"
                required
                value={form.companyName}
                onChange={(e) => set("companyName", e.target.value)}
              />
            )}
          </Field>

          <Field id={id("email")} label="Work email" error={errors.email}>
            {(control) => (
              <EmailInput
                id={control.id}
                name="email"
                aria-describedby={control["aria-describedby"]}
                aria-invalid={control["aria-invalid"]}
                placeholder="you@company.com"
                required
                value={form.email}
                onChange={(v) => set("email", v)}
              />
            )}
          </Field>

          <Field id={id("phone")} label="Phone" error={errors.phone}>
            {(control) => (
              <PhoneField
                id={control.id}
                describedBy={control["aria-describedby"]}
                invalid={control["aria-invalid"]}
                required
                country={form.country}
                onCountryChange={(code) => set("country", code)}
                value={form.phone}
                onChange={(v) => set("phone", v)}
              />
            )}
          </Field>
        </div>
      </div>

      <div className={s.group} role="group" aria-labelledby={`${idPrefix}-g2`}>
        <p className={s.legend} id={`${idPrefix}-g2`}>
          <b>02</b> Your fleet
        </p>
        <div className={s.grid}>
          <Field id={id("fleetSize")} label="Fleet size" error={errors.fleetSize} as="group">
            {(control) => (
              <Picker
                id={control.id}
                labelId={labelIdFor(control.id)}
                describedBy={control["aria-describedby"]}
                invalid={control["aria-invalid"]}
                title="Fleet size"
                placeholder="Select fleet size"
                options={FLEET_OPTIONS}
                value={form.fleetSize}
                onChange={(v) => set("fleetSize", v)}
              />
            )}
          </Field>

          <Field id={id("businessType")} label="Business type" error={errors.businessType} as="group">
            {(control) => (
              <Picker
                id={control.id}
                labelId={labelIdFor(control.id)}
                describedBy={control["aria-describedby"]}
                invalid={control["aria-invalid"]}
                title="Business type"
                placeholder="Select business type"
                options={BUSINESS_OPTIONS}
                value={form.businessType}
                onChange={(v) => set("businessType", v)}
              />
            )}
          </Field>
        </div>
      </div>

      {schedule && (
        <div className={s.group} role="group" aria-labelledby={`${idPrefix}-g3`}>
          <p className={s.legend} id={`${idPrefix}-g3`}>
            <b>03</b> Preferred slot
            <span className={s.legendNote}>Optional</span>
          </p>
          <div className={s.grid}>
            <Field id={id("preferredDate")} label="Date" error={errors.preferredDate}>
              {(control) => (
                <input
                  {...control}
                  className={s.control}
                  type="date"
                  min={todayStr()}
                  value={form.preferredDate}
                  onChange={(e) => set("preferredDate", e.target.value)}
                />
              )}
            </Field>

            <Field id={id("preferredTime")} label="Time">
              {(control) => (
                <input
                  {...control}
                  className={s.control}
                  type="time"
                  value={form.preferredTime}
                  onChange={(e) => set("preferredTime", e.target.value)}
                />
              )}
            </Field>
          </div>
        </div>
      )}

      <div className={s.group} role="group" aria-labelledby={`${idPrefix}-g4`}>
        <p className={s.legend} id={`${idPrefix}-g4`}>
          <b>{lastStep}</b> Anything else
          <span className={s.legendNote}>Optional</span>
        </p>
        <Field id={id("message")} label="Message">
          {(control) => (
            <textarea
              {...control}
              className={s.textarea}
              name="message"
              rows={4}
              enterKeyHint="enter"
              placeholder={messagePlaceholder ?? "Operating model, what you would like to track, questions for the call."}
              value={form.message}
              onChange={(e) => set("message", e.target.value)}
            />
          )}
        </Field>
      </div>
    </>
  );
}
