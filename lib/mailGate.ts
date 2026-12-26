/**
 * Decides whether this server may send real email (demo requests and job
 * applications). By default only the live site does.
 *
 * - A development server never sends, even when credentials are present in its
 *   environment, so work on a developer's machine cannot reach a real inbox by
 *   accident.
 * - A Vercel preview deployment runs as "production" and usually carries the
 *   same credentials as the live site, so a test on a preview link would mail
 *   real inboxes. It is held back in the same way.
 *
 * To test sending on purpose, set SEND_MAIL_IN_PREVIEW=1 on the preview
 * deployment, or BOOK_DEMO_SEND_IN_DEV=1 on a development server, beside the
 * Graph credentials.
 */
export type MailHold = "development" | "preview" | null;

export function mailHold(): MailHold {
  if (process.env.VERCEL_ENV === "preview") {
    return process.env.SEND_MAIL_IN_PREVIEW === "1" ? null : "preview";
  }
  if (process.env.NODE_ENV !== "production") {
    return process.env.BOOK_DEMO_SEND_IN_DEV === "1" ? null : "development";
  }
  return null;
}

/** The answer a held server gives in place of sending. */
export function mailHoldWarning(hold: Exclude<MailHold, null>): string {
  return `Email is not sent from a ${hold} server. Request accepted without sending mail.`;
}
