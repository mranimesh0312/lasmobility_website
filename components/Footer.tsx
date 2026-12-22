"use client";

import Link from "next/link";
import { Mail, MapPin, Phone, Instagram, Linkedin, Facebook, ArrowRight } from "lucide-react";
import ThemeLogo from "@/components/ThemeLogo";
import { COMPANY } from "@/data/company";

const platform = [
  { href: "/features",       label: "Features" },
  { href: "/rent360",        label: "Rent360" },
  { href: "/solutions",      label: "Solutions" },
  { href: "/industries",     label: "Industries" },
  { href: "/ai-intelligence",label: "AI Intelligence" },
  { href: "/about",          label: "About Us" },
  { href: "/careers",        label: "Careers" },
  { href: "/contact",        label: "Contact" },
];

const legal = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms",   label: "Terms of Service" },
];

const features = [
  { href: "/features#tracking", label: "Live Tracking" },
  { href: "/features#safety",   label: "Driver Safety" },
  { href: "/features#fuel",     label: "Fuel Monitoring" },
  { href: "/features#routes",   label: "Route Analytics" },
  { href: "/features#alerts",   label: "Smart Alerts" },
];

const socialLinks = [
  {
    href: COMPANY.instagram,
    label: "Instagram",
    icon: Instagram
  },
  {
    href: COMPANY.linkedin,
    label: "LinkedIn",
    icon: Linkedin
  },
  {
    href: COMPANY.facebook,
    label: "Facebook",
    icon: Facebook
  }
];

export default function Footer() {
  return (
    <footer
      style={{
        background: "var(--bg-deep)",
        borderTop: "1px solid var(--border)",
      }}
    >
      {/* Main footer */}
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-10 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          {/* Brand */}
          <div className="col-span-2 lg:col-span-1">
            <ThemeLogo width={200} height={45} className="h-11 w-auto" />
            <p className="mt-5 max-w-xs text-sm leading-7" style={{ color: "var(--text-secondary)" }}>
              AI-powered fleet management and mobility intelligence — real-time visibility, safety insights, and operational excellence for modern businesses.
            </p>
            <div className="mt-6 space-y-1 lg:space-y-3">
              <a
                href={COMPANY.phoneHref}
                className="flex items-center gap-2 py-1 text-sm transition hover:opacity-80 lg:py-0"
                style={{ color: "var(--text-secondary)" }}
              >
                <Phone className="h-4 w-4 shrink-0" style={{ color: "var(--accent-text)" }} />
                {COMPANY.phone}
              </a>
              <a
                href={COMPANY.emailHref}
                className="flex items-center gap-2 py-1 text-sm transition hover:opacity-80 lg:py-0"
                style={{ color: "var(--text-secondary)" }}
              >
                <Mail className="h-4 w-4 shrink-0" style={{ color: "var(--accent-text)" }} />
                {COMPANY.email}
              </a>
              <address className="flex items-start gap-2 text-sm not-italic leading-6" style={{ color: "var(--text-secondary)" }}>
                <MapPin className="mt-1 h-4 w-4 shrink-0" style={{ color: "var(--accent-text)" }} />
                <span>
                  {COMPANY.legalName}
                  <br />
                  {COMPANY.addressLines[0]}, {COMPANY.addressLines[1]}, {COMPANY.addressLines[2]}
                </span>
              </address>
            </div>
            <div className="mt-6 flex items-center gap-3">
              {socialLinks.map(({ href, label, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`LAS Mobility on ${label}`}
                  className="flex h-11 w-11 items-center justify-center rounded-lg border transition hover:opacity-80 lg:h-9 lg:w-9"
                  style={{ border: "1px solid var(--border)", color: "var(--text-secondary)" }}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          {/* Platform */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>Platform</h3>
            <ul className="mt-4 space-y-0.5 lg:space-y-2.5">
              {platform.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-block py-2 text-sm font-medium transition hover:opacity-80 lg:py-0"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Features */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>Features</h3>
            <ul className="mt-4 space-y-0.5 lg:space-y-2.5">
              {features.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-block py-2 text-sm font-medium transition hover:opacity-80 lg:py-0"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div className="col-span-2 lg:col-span-1">
            <h3 className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>Stay Updated</h3>
            <p className="mt-4 text-sm" style={{ color: "var(--text-secondary)" }}>
              Fleet management insights, product updates, and industry news.
            </p>
            <form className="mt-4" onSubmit={(e) => e.preventDefault()}>
              <div
                className="flex overflow-hidden rounded-lg border"
                style={{ borderColor: "var(--border)", background: "var(--bg-card)" }}
              >
                <input
                  type="email"
                  placeholder="Your email"
                  className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-base outline-none placeholder:opacity-40 lg:text-sm"
                  style={{ color: "var(--text-primary)" }}
                />
                <button
                  type="submit"
                  className="btn-primary flex shrink-0 items-center gap-1 px-3 py-2.5 text-xs font-semibold"
                >
                  Subscribe <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </form>
            <ul className="mt-6 space-y-0.5 lg:space-y-2.5">
              {legal.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-block py-2 text-sm font-medium transition hover:opacity-80 lg:py-0"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t px-4 pb-24 pt-5 sm:px-6 sm:pb-5 lg:px-8" style={{ borderColor: "var(--border)" }}>
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-center text-sm sm:flex-row sm:pr-20 sm:text-left" style={{ color: "var(--text-muted)" }}>
          <p>&copy; {new Date().getFullYear()} {COMPANY.legalName} All rights reserved.</p>
          <p>{COMPANY.brandLine}</p>
        </div>
      </div>
    </footer>
  );
}
