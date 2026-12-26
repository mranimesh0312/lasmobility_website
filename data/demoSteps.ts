/**
 * What follows a demo request, in the order it happens. Printed by the demo
 * call that closes most pages and on the contact page (before sending), and on
 * the thank-you page (after). The first step gives no reply time: the business
 * has not confirmed one (V2-NEEDS.md).
 */
export const NEXT_STEPS = [
  {
    title: "We call or email you back.",
    before: "On the number or address you give us.",
    after: "On the number or address you gave us.",
  },
  {
    title: "We ask about your fleet.",
    before: "Vehicle types, where they run, and what you want to fix first.",
    after: "Vehicle types, where they run, and what you want to fix first.",
  },
  {
    title: "We show you the product live.",
    before: "A call with a screen share, not a slide deck.",
    after: "A call with a screen share, not a slide deck.",
  },
] as const;
