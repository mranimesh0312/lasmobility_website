import type { Metadata } from "next";
import { ArrowUpRight, Mail, Phone } from "lucide-react";
import ContactForm from "@/components/ContactForm";
import { COMPANY } from "@/data/company";
import s from "./Contact.module.scss";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact LAS Mobility to request a demo for AI-powered fleet management, real-time tracking, and fleet intelligence.",
};

export default function ContactPage() {
  return (
    <section className={s.page}>
      <div className={s.wrap}>
        <div className={s.intro}>
          <p className={s.kicker}>Contact</p>
          <h1 className={s.h1}>Book a LAS Mobility demo</h1>
          <p className={s.lead}>
            Tell us about your fleet size, operating model, and visibility goals. We&apos;ll help you evaluate how LAS
            Mobility can support real-time tracking, alerts, safety insights, and AI-powered analytics.
          </p>
          <div className={s.quick}>
            <a href={COMPANY.phoneHref} aria-label={`Call ${COMPANY.phone}`}>
              <Phone aria-hidden /> Call us
            </a>
            <a href={COMPANY.emailHref} aria-label={`Email ${COMPANY.email}`}>
              <Mail aria-hidden /> Email us
            </a>
          </div>
        </div>

        <div className={s.form}>
          <div className={s.formHead}>
            <h2>Request a demo</h2>
            <p>Tell us who you are and what you run. We reply within one business day.</p>
          </div>
          <ContactForm />
        </div>

        <dl className={s.details}>
          <div className={s.row}>
            <dt>Call</dt>
            <dd>
              <a href={COMPANY.phoneHref}>
                {COMPANY.phone} <ArrowUpRight aria-hidden />
              </a>
            </dd>
          </div>
          <div className={s.row}>
            <dt>Email</dt>
            <dd>
              <a href={COMPANY.emailHref}>
                {COMPANY.email} <ArrowUpRight aria-hidden />
              </a>
            </dd>
          </div>
          <div className={s.row}>
            <dt>Office</dt>
            <dd>
              {COMPANY.legalName}
              {COMPANY.addressLines.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
