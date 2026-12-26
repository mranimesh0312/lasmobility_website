/**
 * The demo request, as the form sends it and the API accepts it.
 *
 * components/shell/DemoForm.tsx and ./route.ts both read this file, so the
 * browser and the server check the four fields the same way and use the same
 * words for each mistake. Plain data and pure functions only: this file is
 * bundled for the browser too.
 */

/** Fleet sizes. The form sends `value`; the emails print `label`. */
export const FLEET_OPTIONS = [
  { value: "1-5", label: "1 to 5 vehicles" },
  { value: "6-25", label: "6 to 25 vehicles" },
  { value: "26-100", label: "26 to 100 vehicles" },
  { value: "101-500", label: "101 to 500 vehicles" },
  { value: "500+", label: "More than 500 vehicles" },
  { value: "not-sure", label: "Not sure yet" },
] as const;

export type FleetValue = (typeof FLEET_OPTIONS)[number]["value"];

export const FLEET_VALUES = FLEET_OPTIONS.map((o) => o.value) as [FleetValue, ...FleetValue[]];

/** The words for a fleet size value, or nothing when the value is not one of ours. */
export function fleetLabel(value: string): string | undefined {
  return FLEET_OPTIONS.find((o) => o.value === value)?.label;
}

export type DemoField = "fullName" | "phone" | "email" | "fleetSize";

/** In the order they stand on screen: the first one in error takes the focus. */
export const DEMO_FIELDS: readonly DemoField[] = ["fullName", "phone", "email", "fleetSize"];

export type DemoFieldErrors = Partial<Record<DemoField, string>>;

export const DEMO_LIMITS = {
  nameMin: 2,
  nameMax: 100,
  /** The longest address the mail standards allow. */
  emailMax: 254,
  /** Characters, as typed: digits, spaces, brackets, hyphens and a plus sign. */
  phoneMax: 32,
  phoneDigitsMin: 8,
  /** The longest international number (E.164). */
  phoneDigitsMax: 15,
} as const;

/** One plain sentence per mistake, printed under the field. */
export const DEMO_MESSAGES = {
  fullName: "Enter your name.",
  fullNameLong: `Use a shorter name, ${DEMO_LIMITS.nameMax} characters at most.`,
  phone: "Enter a phone number with its country code, for example +91 98765 43210.",
  email: "Enter an email address, for example name@company.com.",
  fleetSize: "Choose a fleet size.",
} as const;

/**
 * How long the form must have been open before the API believes a person
 * filled it in (the timing check in route.ts). The form waits out the rest
 * for someone who is quicker than this, so a real visitor never trips it.
 */
export const MIN_FILL_MS = 3000;

/** The pattern the server's validator (zod) uses for an email address, so both sides agree. */
export const EMAIL_PATTERN = /^(?!\.)(?!.*\.\.)([A-Za-z0-9_'+\-\.]*)[A-Za-z0-9_+-]@([A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/;

export const phoneDigits = (phone: string) => phone.replace(/\D/g, "");

/** True when the number is long enough to ring and short enough to be real. */
export function phoneLooksReal(digitCount: number): boolean {
  return digitCount >= DEMO_LIMITS.phoneDigitsMin && digitCount <= DEMO_LIMITS.phoneDigitsMax;
}

/** The four fields a visitor fills in. An empty result means all four are fine. */
export function checkDemoFields(v: Record<DemoField, string>): DemoFieldErrors {
  const e: DemoFieldErrors = {};

  const name = v.fullName.trim();
  if (name.length < DEMO_LIMITS.nameMin) e.fullName = DEMO_MESSAGES.fullName;
  else if (name.length > DEMO_LIMITS.nameMax) e.fullName = DEMO_MESSAGES.fullNameLong;

  const phone = v.phone.trim();
  if (phone.length > DEMO_LIMITS.phoneMax || !phoneLooksReal(phoneDigits(phone).length)) e.phone = DEMO_MESSAGES.phone;

  const email = v.email.trim();
  if (email.length > DEMO_LIMITS.emailMax || !EMAIL_PATTERN.test(email)) e.email = DEMO_MESSAGES.email;

  if (!fleetLabel(v.fleetSize)) e.fleetSize = DEMO_MESSAGES.fleetSize;

  return e;
}
