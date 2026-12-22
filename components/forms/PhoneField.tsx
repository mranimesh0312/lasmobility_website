"use client";

import { useRef } from "react";
import Picker from "./Picker";
import type { PickerOption } from "./Picker";
import { COUNTRIES } from "./formData";
import s from "./Form.module.scss";

interface PhoneFieldProps {
  id: string;
  /** ISO country code of the selected dial code. */
  country: string;
  onCountryChange: (code: string) => void;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  invalid?: boolean;
  describedBy?: string;
  enterKeyHint?: "next" | "done" | "send";
}

const COUNTRY_OPTIONS: PickerOption[] = COUNTRIES.map((c) => ({
  value: c.code,
  label: c.name,
  meta: c.dial,
  code: c.code,
}));

/** Dial code and number in one box; the code opens the country picker. */
export default function PhoneField({
  id,
  country,
  onCountryChange,
  value,
  onChange,
  placeholder = "98765 43210",
  required,
  invalid,
  describedBy,
  enterKeyHint = "next",
}: PhoneFieldProps) {
  const boxRef = useRef<HTMLDivElement>(null);

  return (
    <div ref={boxRef} className={s.phone} data-invalid={invalid || undefined}>
      <Picker
        id={`${id}-country`}
        title="Country code"
        variant="code"
        searchable
        searchPlaceholder="Search country or code"
        options={COUNTRY_OPTIONS}
        value={country}
        onChange={onCountryChange}
        anchorRef={boxRef}
        renderValue={(o) => (
          <>
            <i>{o.code}</i> {o.meta}
          </>
        )}
      />
      <input
        id={id}
        className={s.phoneInput}
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        enterKeyHint={enterKeyHint}
        placeholder={placeholder}
        required={required}
        aria-required={required || undefined}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/[^\d+\-\s()]/g, ""))}
      />
    </div>
  );
}
