"use client";

import { useCallback, useState } from "react";
import { countryByCode, DEFAULT_COUNTRY_CODE } from "./formData";

/** State of a demo request, as posted to /api/book-demo. */
export interface DemoForm {
  fullName: string;
  companyName: string;
  email: string;
  /** ISO code; sent as countryDial + countryName. */
  country: string;
  phone: string;
  fleetSize: string;
  businessType: string;
  preferredDate: string;
  preferredTime: string;
  message: string;
  /** Honeypot: people never see it, so it stays empty. */
  website: string;
}

export type DemoErrors = Partial<Record<keyof DemoForm, string>>;
export type DemoStatus = "idle" | "loading" | "success";

export const EMPTY_DEMO: DemoForm = {
  fullName: "",
  companyName: "",
  email: "",
  country: DEFAULT_COUNTRY_CODE,
  phone: "",
  fleetSize: "",
  businessType: "",
  preferredDate: "",
  preferredTime: "",
  message: "",
  website: "",
};

/** Field order on screen, used to focus the first one that needs fixing. */
const FIELD_ORDER: (keyof DemoForm)[] = [
  "fullName",
  "companyName",
  "email",
  "phone",
  "fleetSize",
  "businessType",
  "preferredDate",
];

/** Mirrors the zod schema in app/api/book-demo/route.ts. */
export function validateDemo(f: DemoForm): DemoErrors {
  const e: DemoErrors = {};
  if (f.fullName.trim().length < 2) e.fullName = "Full name must be at least 2 characters.";
  if (!f.companyName.trim()) e.companyName = "Company name is required.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = "Please enter a valid email address.";
  if (f.phone.replace(/\D/g, "").length < 6) e.phone = "Please enter a valid phone number.";
  if (!f.fleetSize) e.fleetSize = "Please select your fleet size.";
  if (!f.businessType) e.businessType = "Please select your business type.";
  if (f.preferredDate) {
    const d = new Date(f.preferredDate);
    if (d < new Date(new Date().toDateString())) e.preferredDate = "Please select a future date.";
  }
  return e;
}

export const demoFieldId = (prefix: string, key: keyof DemoForm) => `${prefix}-${key}`;

interface Options {
  /** Prefix of the field ids rendered by DemoRequestFields. */
  idPrefix: string;
  /** Page the request came from; defaults to the current URL. */
  source?: string;
  onSuccess?: (form: DemoForm) => void;
  onError?: (message: string) => void;
}

/**
 * One implementation of the demo request for the contact page and the
 * Book-a-demo dialog: state, validation, and the POST to /api/book-demo.
 */
export function useDemoRequest({ idPrefix, source, onSuccess, onError }: Options) {
  const [form, setForm] = useState<DemoForm>(EMPTY_DEMO);
  const [errors, setErrors] = useState<DemoErrors>({});
  const [status, setStatus] = useState<DemoStatus>("idle");
  const [submitError, setSubmitError] = useState<string | null>(null);

  const set = useCallback((key: keyof DemoForm, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    setForm(EMPTY_DEMO);
    setErrors({});
    setStatus("idle");
    setSubmitError(null);
  }, []);

  const submit = useCallback(
    async (event?: React.FormEvent) => {
      event?.preventDefault();
      if (status === "loading") return;

      const found = validateDemo(form);
      if (Object.keys(found).length) {
        setErrors(found);
        const first = FIELD_ORDER.find((key) => found[key]);
        if (first) document.getElementById(demoFieldId(idPrefix, first))?.focus();
        return;
      }

      setStatus("loading");
      setSubmitError(null);
      try {
        const { country: countryCode, ...fields } = form;
        const country = countryByCode(countryCode);
        const res = await fetch("/api/book-demo", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...fields,
            countryDial: country.dial,
            countryName: country.name,
            sourceUrl: source || window.location.href,
          }),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(json?.error ?? "We could not send your request. Please try again.");
        setStatus("success");
        onSuccess?.(form);
      } catch (err) {
        // fetch rejects with a TypeError when the network is unreachable.
        const message =
          err instanceof TypeError
            ? "We could not reach the server. Check your connection and try again."
            : err instanceof Error
              ? err.message
              : "Something went wrong. Please try again.";
        setStatus("idle");
        setSubmitError(message);
        onError?.(message);
      }
    },
    [form, status, idPrefix, source, onSuccess, onError],
  );

  return { form, errors, status, submitError, set, submit, reset };
}
