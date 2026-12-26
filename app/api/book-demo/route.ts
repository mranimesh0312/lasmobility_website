import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { COMPANY } from "@/data/company";
import { mailHold, mailHoldWarning } from "@/lib/mailGate";
import { PALETTE } from "@/lib/palette";
import {
  DEMO_FIELDS,
  DEMO_LIMITS,
  DEMO_MESSAGES,
  FLEET_VALUES,
  MIN_FILL_MS,
  fleetLabel,
  phoneDigits,
  phoneLooksReal,
  type DemoField,
  type DemoFieldErrors,
} from "./contract";

/*
 * Spam protection. Three measures, none of which asks the visitor to do
 * anything.
 *
 * 1. Rate limit. Five requests an hour from one address, counted in this
 *    server's memory. On Vercel every instance keeps its own count, so this
 *    is a first line only. A visitor over the limit is told so (429).
 * 2. Honeypot. The form carries a field named "website" that people cannot
 *    see or reach. A script that fills in every field gives itself away.
 * 3. Timing. The form reports how long it was open. Nobody types a name, a
 *    phone number and an email address in under three seconds, so a request
 *    that claims to, or does not say, is treated as a script.
 *
 * A request caught by 2 or 3 is dropped, and answered exactly like one that
 * was sent: `{ success: true }`, after a pause about as long as a real send.
 * The sender cannot tell that nothing happened. The drop is logged here.
 */

const rlMap = new Map<string, { count: number; windowStart: number }>();
const RL_WINDOW_MS = 60 * 60 * 1000;
const RL_MAX = 5;

/** A demo request is a few hundred bytes. Anything far larger is not one. */
const MAX_BODY_BYTES = 16 * 1024;

/*
 * Email leaves only from the live site. A development server and a Vercel
 * preview deployment never talk to Microsoft Graph unless told to on purpose:
 * see lib/mailGate.ts for the two switches.
 */

const ADMIN_RECIPIENTS = [
  "animesh@lasmobility.com",
  "lokesh@lasmobility.com",
  "ashish@lasmobility.com"
];

const INSTAGRAM_URL = "https://www.instagram.com/lasmobility?igsh=MWptcjhza25udmgzbw%3D%3D&utm_source=qr";
const LINKEDIN_URL = "https://www.linkedin.com/company/lasmobility/";
const FACEBOOK_URL = "https://www.facebook.com/share/1GpgZDRwvm/?mibextid=wwXIfr";

type GraphRecipient = {
  emailAddress: {
    address: string;
  };
};

/** Spam measure 1. */
function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rlMap.get(ip);
  if (!entry || now - entry.windowStart > RL_WINDOW_MS) {
    rlMap.set(ip, { count: 1, windowStart: now });
    return true;
  }
  if (entry.count >= RL_MAX) return false;
  entry.count++;
  return true;
}

/** Spam measure 3: true when the form says it was open long enough for a person to have filled it in. */
function filledByAPerson(elapsedMs: unknown): boolean {
  return typeof elapsedMs === "number" && Number.isFinite(elapsedMs) && elapsedMs >= MIN_FILL_MS;
}

/** What a caught script receives: the same answer as a real success, after about as long. */
async function dropped(reason: "honeypot" | "timing") {
  console.info(`[book-demo] dropped as automated (${reason}); nothing sent`);
  await new Promise((resolve) => setTimeout(resolve, 400 + Math.random() * 500));
  return NextResponse.json({ success: true });
}

const TOO_LONG = "One of the details is too long.";
const extra = (max: number) => z.string().max(max, TOO_LONG).optional().default("");

const schema = z.object({
  // The four fields the form asks for. Limits and wording come from ./contract.
  fullName: z
    .string()
    .min(DEMO_LIMITS.nameMin, DEMO_MESSAGES.fullName)
    .max(DEMO_LIMITS.nameMax, DEMO_MESSAGES.fullNameLong),
  email: z.email(DEMO_MESSAGES.email).max(DEMO_LIMITS.emailMax, DEMO_MESSAGES.email),
  phone: z
    .string()
    .max(DEMO_LIMITS.phoneMax, DEMO_MESSAGES.phone)
    .refine((value) => phoneLooksReal(phoneDigits(value).length), DEMO_MESSAGES.phone),
  fleetSize: z.enum(FLEET_VALUES, DEMO_MESSAGES.fleetSize),

  // Not asked for by the four-field form. Read when a caller sends them, and
  // left out of the emails when it does not.
  companyName: extra(160),
  businessType: extra(80),
  countryDial: z.string().regex(/^(\+\d{1,4})?$/, "That dialling code is not valid.").optional().default(""),
  countryName: extra(80),
  preferredDate: extra(20),
  preferredTime: extra(20),
  message: extra(2000),
  sourceUrl: extra(300)
});

type DemoRequest = z.infer<typeof schema>;

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

function readString(record: Record<string, unknown>, ...keys: string[]) {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string") {
      return value.trim();
    }
  }
  return "";
}

/** One line of text: control characters, tabs and line breaks become a single space. */
function readLine(record: Record<string, unknown>, ...keys: string[]) {
  return readString(record, ...keys)
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeDate(value: string) {
  const trimmed = value.trim();
  const ddmmyyyy = /^(\d{2})-(\d{2})-(\d{4})$/.exec(trimmed);
  if (ddmmyyyy) {
    return `${ddmmyyyy[3]}-${ddmmyyyy[2]}-${ddmmyyyy[1]}`;
  }
  return trimmed;
}

function normalizePayload(record: Record<string, unknown>) {
  return {
    fullName: readLine(record, "fullName", "name"),
    companyName: readLine(record, "companyName", "company"),
    email: readLine(record, "email"),
    // Empty unless the caller chose a country separately. No code is assumed.
    countryDial: readLine(record, "countryDial"),
    countryName: readLine(record, "countryName"),
    phone: readLine(record, "phone")
      .replace(/[^\d+\-\s()]/g, "")
      .trim(),
    fleetSize: readLine(record, "fleetSize"),
    businessType: readLine(record, "businessType"),
    preferredDate: normalizeDate(readLine(record, "preferredDate")),
    preferredTime: readLine(record, "preferredTime"),
    message: readString(record, "message").replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, " "),
    // Written by the form, not typed by the visitor: cut to length, never refused.
    sourceUrl: readLine(record, "sourceUrl").slice(0, 300)
  };
}

function isDemoField(key: unknown): key is DemoField {
  return typeof key === "string" && (DEMO_FIELDS as readonly string[]).includes(key);
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

/**
 * The number for the email, as close to what the visitor typed as it can be.
 *
 * A dialling code is put in front only when one came with the request as a
 * field of its own AND the number does not already carry a code. The earlier
 * version always put a code in front (and assumed +91 when none was sent), so
 * "+91 98765 43210" was printed as "+91 +91 98765 43210" and a number from
 * another country got India's code. When it is not clear whether the code is
 * already there, the number is left exactly as typed.
 */
function formatPhone(data: DemoRequest) {
  const typed = data.phone;
  const dial = data.countryDial;
  if (!dial) return typed;
  if (/^(\+|00)/.test(typed)) return typed;
  if (phoneDigits(typed).startsWith(phoneDigits(dial))) return typed;
  return `${dial} ${typed}`;
}

function formatFleet(data: DemoRequest) {
  return fleetLabel(data.fleetSize) ?? data.fleetSize;
}

function formatPreferredDemo(data: DemoRequest) {
  if (!data.preferredDate) return "Not specified";
  return `${data.preferredDate}${data.preferredTime ? ` at ${data.preferredTime}` : ""}`;
}

function getSiteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || "https://lasmobility.com").replace(/\/$/, "");
}

function emailShell(content: string) {
  const siteUrl = getSiteUrl();
  const logoUrl = `${siteUrl}/brand/logo-dark.png`;

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
</head>
<body style="margin:0;padding:0;background:#f3f7fb;font-family:Arial,'Helvetica Neue',Helvetica,sans-serif;color:#0f172a;">
  <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#f3f7fb;padding:28px 14px;">
    <tr>
      <td align="center">
        <table width="640" cellpadding="0" cellspacing="0" role="presentation" style="max-width:640px;width:100%;background:#ffffff;border-radius:18px;overflow:hidden;box-shadow:0 18px 60px rgba(15,23,42,0.12);">
          <tr>
            <td style="background:linear-gradient(135deg,#06152b 0%,#082f49 100%);padding:26px 32px;">
              <img src="${logoUrl}" width="190" alt="LAS Mobility" style="display:block;max-width:190px;height:auto;" />
              <p style="margin:14px 0 0;font-size:13px;letter-spacing:0.16em;text-transform:uppercase;color:#92d2d5;font-weight:700;">AI-Powered Fleet Intelligence</p>
            </td>
          </tr>
          ${content}
          <tr>
            <td style="background:#f8fafc;border-top:1px solid #e2e8f0;padding:20px 32px;">
              <p style="margin:0;font-size:12px;line-height:20px;color:#64748b;">
                LAS Mobility &bull; Real-time tracking, fleet intelligence, driver safety, and analytics.
                For help, contact <a href="mailto:support@lasmobility.com" style="color:#0891b2;text-decoration:none;font-weight:700;">support@lasmobility.com</a>.
              </p>
              <table cellpadding="0" cellspacing="0" role="presentation" style="margin-top:14px;">
                <tr>
                  <td>
                    <a href="${INSTAGRAM_URL}" style="display:inline-block;text-decoration:none;background:#ffffff;border:1px solid #e2e8f0;border-radius:10px;padding:9px 12px;color:#0891b2;font-size:12px;font-weight:800;">
                      <span style="font-size:14px;vertical-align:-1px;">&#9673;</span>&nbsp; Instagram
                    </a>
                  </td>
                  <td style="width:10px;"></td>
                  <td>
                    <a href="${LINKEDIN_URL}" style="display:inline-block;text-decoration:none;background:#ffffff;border:1px solid #e2e8f0;border-radius:10px;padding:9px 12px;color:#0891b2;font-size:12px;font-weight:800;">
                      <span style="font-size:14px;vertical-align:-1px;">in</span>&nbsp; LinkedIn
                    </a>
                  </td>
                  <td style="width:10px;"></td>
                  <td>
                    <a href="${FACEBOOK_URL}" style="display:inline-block;text-decoration:none;background:#ffffff;border:1px solid #e2e8f0;border-radius:10px;padding:9px 12px;color:#0891b2;font-size:12px;font-weight:800;">
                      <span style="font-size:14px;vertical-align:-1px;">f</span>&nbsp; Facebook
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function acknowledgementEmailHtml(data: DemoRequest) {
  const firstName = escapeHtml(data.fullName.trim().split(/\s+/)[0] || data.fullName);
  // The four-field form does not ask for a company; the sentence reads without one.
  const forCompany = data.companyName ? ` for <strong>${escapeHtml(data.companyName)}</strong>` : "";

  return emailShell(`
    <tr>
      <td style="padding:34px 32px 18px;">
        <h1 style="margin:0;font-size:28px;line-height:36px;color:#06152b;">Thank you for booking a LAS Mobility demo</h1>
        <p style="margin:16px 0 0;font-size:16px;line-height:26px;color:#475569;">
          Hi ${firstName}, we have received your demo request${forCompany}. Our fleet intelligence team will review your requirements and contact you within one business day.
        </p>
      </td>
    </tr>
    <tr>
      <td style="padding:0 32px 28px;">
        <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#ecfeff;border:1px solid #92d2d5;border-radius:14px;">
          <tr>
            <td style="padding:20px;">
              <p style="margin:0;font-size:14px;font-weight:700;color:#0e7490;">What happens next?</p>
              <ul style="margin:12px 0 0;padding-left:20px;color:#334155;font-size:14px;line-height:24px;">
                <li>We will understand your fleet size, business type, and operating goals.</li>
                <li>We will schedule a personalized walkthrough of relevant LAS Mobility capabilities.</li>
                <li>You will see how live tracking, alerts, analytics, and AI insights fit your operation.</li>
              </ul>
            </td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td style="padding:0 32px 34px;">
        <a href="${getSiteUrl()}" style="display:inline-block;background:#6cabae;color:#06152b;text-decoration:none;font-weight:800;font-size:14px;padding:13px 20px;border-radius:10px;">Visit LAS Mobility</a>
      </td>
    </tr>
  `);
}

function adminEmailHtml(data: DemoRequest, submittedAt: string) {
  // A row is printed only for a detail the request carries, so the table has
  // no empty or "not provided" lines for fields the form no longer asks for.
  const rows: [string, string][] = [["Name", data.fullName]];
  if (data.companyName) rows.push(["Company", data.companyName]);
  rows.push(["Email", data.email], ["Phone", formatPhone(data)]);
  if (data.countryName || data.countryDial) {
    rows.push(["Country", data.countryName && data.countryDial ? `${data.countryName} (${data.countryDial})` : data.countryName || data.countryDial]);
  }
  rows.push(["Fleet Size", formatFleet(data)]);
  if (data.businessType) rows.push(["Business Type", data.businessType]);
  if (data.preferredDate) rows.push(["Preferred Demo Time", formatPreferredDemo(data)]);
  if (data.message) rows.push(["Message", data.message]);
  rows.push(["Source Page", data.sourceUrl || "Not captured"], ["Submitted At", submittedAt]);

  return emailShell(`
    <tr>
      <td style="padding:30px 32px 12px;">
        <h1 style="margin:0;font-size:26px;line-height:34px;color:#06152b;">New Book Demo Request</h1>
        <p style="margin:12px 0 0;font-size:15px;line-height:24px;color:#475569;">
          A new prospect submitted the LAS Mobility demo form. Full details are below.
        </p>
      </td>
    </tr>
    <tr>
      <td style="padding:8px 32px 32px;">
        <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="border-collapse:collapse;border:1px solid #e2e8f0;border-radius:14px;overflow:hidden;">
          ${rows
            .map(
              ([label, value], index) => `
                <tr style="background:${index % 2 === 0 ? PALETTE.white : PALETTE.slate50};">
                  <td style="width:34%;padding:13px 16px;border-bottom:1px solid #e2e8f0;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;font-weight:800;color:#64748b;vertical-align:top;">${escapeHtml(label)}</td>
                  <td style="padding:13px 16px;border-bottom:1px solid #e2e8f0;font-size:14px;line-height:22px;font-weight:600;color:#0f172a;word-break:break-word;">${escapeHtml(value)}</td>
                </tr>`
            )
            .join("")}
        </table>
        <p style="margin:18px 0 0;font-size:13px;color:#64748b;">
          Reply to this email thread or contact the client directly at
          <a href="mailto:${escapeHtml(data.email)}" style="color:#0891b2;text-decoration:none;font-weight:800;">${escapeHtml(data.email)}</a>.
        </p>
      </td>
    </tr>
  `);
}

/** The subject names the company when there is one, and the fleet size when there is not. */
function adminSubject(data: DemoRequest) {
  const who = data.companyName ? `${data.companyName} (${data.fullName})` : `${data.fullName} (${formatFleet(data)})`;
  return `New LAS Mobility Demo Request - ${who}`;
}

async function getGraphAccessToken() {
  const tenantId = process.env.MICROSOFT_GRAPH_TENANT_ID;
  const clientId = process.env.MICROSOFT_GRAPH_CLIENT_ID;
  const clientSecret = process.env.MICROSOFT_GRAPH_CLIENT_SECRET;

  if (!tenantId || !clientId || !clientSecret) {
    throw new Error("Microsoft Graph email environment variables are not configured.");
  }

  const response = await fetch(`https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      scope: "https://graph.microsoft.com/.default",
      grant_type: "client_credentials"
    })
  });

  const payload = await response.json();

  if (!response.ok || !payload.access_token) {
    console.error("[book-demo] Graph token error:", payload);
    throw new Error("Could not authenticate Microsoft Graph mail client.");
  }

  return payload.access_token as string;
}

async function sendGraphMail(params: {
  token: string;
  subject: string;
  html: string;
  to: string[];
  replyTo?: string;
}) {
  const fromEmail = process.env.MICROSOFT_GRAPH_FROM_EMAIL || "support@lasmobility.com";
  const response = await fetch(`https://graph.microsoft.com/v1.0/users/${encodeURIComponent(fromEmail)}/sendMail`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${params.token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      message: {
        subject: params.subject,
        body: {
          contentType: "HTML",
          content: params.html
        },
        toRecipients: params.to.map<GraphRecipient>((address) => ({
          emailAddress: { address }
        })),
        ...(params.replyTo
          ? {
              replyTo: [
                {
                  emailAddress: {
                    address: params.replyTo
                  }
                }
              ]
            }
          : {})
      },
      saveToSentItems: true
    })
  });

  if (response.status !== 202) {
    const errorText = await response.text();
    console.error("[book-demo] Graph sendMail error:", response.status, errorText);
    throw new Error("Microsoft Graph could not send email.");
  }
}

/** The request body as text, or null once it passes the size limit. Reading stops there. */
async function readBody(req: NextRequest): Promise<string | null> {
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) return null;
  const reader = req.body?.getReader();
  if (!reader) return "";

  const decoder = new TextDecoder();
  let text = "";
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BODY_BYTES) {
      await reader.cancel();
      return null;
    }
    text += decoder.decode(value, { stream: true });
  }
  return text + decoder.decode();
}

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    req.headers.get("x-real-ip") ??
    "unknown";

  // Spam measure 1: the rate limit.
  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: "Too many requests. Please try again in an hour." },
      { status: 429 }
    );
  }

  const raw = await readBody(req);
  if (raw === null) {
    return NextResponse.json({ error: "That request is too large." }, { status: 413 });
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  const record = asRecord(body);

  const result = schema.safeParse(normalizePayload(record));
  if (!result.success) {
    // One message per field, so the form can print each under its own field.
    const fields: DemoFieldErrors = {};
    let other = "";
    for (const issue of result.error.issues) {
      const key = issue.path[0];
      if (isDemoField(key)) fields[key] ??= issue.message;
      else other ||= issue.message;
    }
    const first = DEMO_FIELDS.map((key) => fields[key]).find(Boolean) ?? (other || "Validation error.");
    console.warn("[book-demo] validation failed:", Object.keys(fields).join(", ") || other);
    return NextResponse.json({ error: first, fields }, { status: 422 });
  }

  const data = result.data;

  // Spam measure 2: the honeypot. Spam measure 3: the timing check.
  if (readString(record, "website")) return dropped("honeypot");
  if (!filledByAPerson(record.elapsedMs)) return dropped("timing");

  const hold = mailHold();
  if (hold) {
    console.info(`[book-demo] ${hold} server: request accepted, nothing sent`);
    return NextResponse.json({ success: true, warning: mailHoldWarning(hold) });
  }

  const submittedAt = new Date().toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "long",
    timeStyle: "medium"
  });

  try {
    const token = await getGraphAccessToken();

    await Promise.all([
      sendGraphMail({
        token,
        to: [data.email],
        subject: "Your LAS Mobility demo request has been received",
        html: acknowledgementEmailHtml(data)
      }),
      sendGraphMail({
        token,
        to: ADMIN_RECIPIENTS,
        replyTo: data.email,
        subject: adminSubject(data),
        html: adminEmailHtml(data, submittedAt)
      })
    ]);

    console.info(`[book-demo] Graph emails sent for ${data.email} at ${submittedAt}`);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[book-demo] Email send failed:", err);

    if (process.env.NODE_ENV !== "production") {
      return NextResponse.json({
        success: true,
        warning: "Email service is not configured locally. Request accepted without sending mail."
      });
    }

    return NextResponse.json(
      { error: `We could not send your request. Please try again, call ${COMPANY.phone} or email ${COMPANY.email}.` },
      { status: 500 }
    );
  }
}
