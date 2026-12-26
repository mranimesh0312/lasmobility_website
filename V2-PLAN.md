# LAS Mobility website v2: audit and plan

Audit date: 25 December 2026. Branch audited: `main` at `14a8a3f`. No code was changed for this audit.

How it was done: every source file was read, a production build was run (`next build`, 49 static pages, passes), and every route was opened in Chrome at 390 px and 1440 px. Sizes below are what the browser downloaded on a local production server; treat them as relative, not as field data.

One correction to the brief: `/v2-reference/index.html` was not in the project, its git history or anywhere on this computer. You chose "build without it", so the reference is created in Phase 3 from the written rules and saved to `/v2-reference`.

## 1. Every route

"Weight" is the phone download for the first view. "Default title" means the page shows the site-wide title "LAS Mobility | AI-Powered Fleet Intelligence" because it has no title of its own.

| Route | Purpose | Main problem today | Stays | Changes |
|---|---|---|---|---|
| `/` | Homepage | 9.2 MB on a phone: a 4.1 MB autoplay video, plus the 3D model (1.7 MB) and three.js (673 KB) that the page never shows. Invented statistics (50,000+ vehicles, 99.9% uptime, 18%, 42%). Moving band of words. | "Your fleet on one screen" idea, dashboard demo, Rent360 teaser, real FAQ topics | New hero (pick a vehicle, follow it, immobilize it), honest numbers, one truck's day, fleet board, industries road. No video, no WebGL. |
| `/features` | Feature index | No `<h1>`. Eleven identical icon cards. The five footer links to `/features#tracking` and others point at anchors that do not exist. | The feature list, checked against the product | Vehicle cutaway: select tracker, tank, cargo, camera or driver to open that feature. Tappable list on phones. |
| `/features/live-tracking` | Feature | Title repeats the brand ("Live Tracking \| LAS Mobility \| LAS Mobility"). Same layout as eight other pages. | Copy in `data/platformModules.ts` (already limited to what the product does) | Own demo first (live map), then problem, how it works, hardware, related, questions |
| `/features/route-analytics` | Feature | Same template, doubled title | Copy | Trip replay demo with a scrubber |
| `/features/driver-safety` | Feature | Same template, doubled title | Copy | Score demo: events change one driver's score |
| `/features/smart-alerts` | Feature | Same template, doubled title | Copy | Rule builder demo: set a limit, watch it fire |
| `/features/route-optimization` | Feature | Same template, doubled title. Claims need checking against the product. | Copy that survives the check | Planned versus driven demo |
| `/features/fuel-monitoring` | Feature | Same template, doubled title | Copy | Tank level demo: refuel and drain detection |
| `/features/temperature-monitoring` | Feature | Same template, doubled title | Copy | Cold-chain demo: door opens, temperature leaves range |
| `/features/driver-identification` | Feature | Same template, doubled title | Copy | Key tap demo: trip assigned to a driver |
| `/features/dash-cam-dvr` | Feature in development | Reads like a shipped feature in places | "In development" status | Honest preview page: what is planned, register interest |
| `/rent360` | Rental product page | 5.1 MB on a phone; loads the 3D model and three.js it does not show. 13,482 px tall on a phone. | Product screens in HTML (`Rent360Screens`), the film, journey copy | One rental followed from enquiry to invoice with the real screen at each step. Film loads only when played. |
| `/rent360/experience` | Rent360 in 3D | 5 MB | The 3D journey | New header and footer, lighter loading state |
| `/experience` | Platform in 3D | 5 MB, same `<h1>` as the homepage | The 3D story | New header and footer, own `<h1>`, lighter loading state |
| `/solutions` | Solutions index | Default title. Invented numbers (22% cost reduction, 99.9% uptime SLA). Organised by fleet type, which repeats Industries. | Links to the six existing sub-pages | Organised by the visitor's problem: fuel cost, safety, delays, theft. Each links to the features that solve it. |
| `/solutions/logistics-delivery` | Solution | Default title. Near copy of `/industries/logistics-transport`. | URL | Rebuilt short, own visual, links to its industry twin |
| `/solutions/school-transport` | Solution | Default title. Near copy of `/industries/education-transport`. | URL | Same |
| `/solutions/employee-transport` | Solution | Default title. Near copy of `/industries/corporate-mobility`. | URL | Same |
| `/solutions/enterprise-fleet` | Solution | Default title | URL | Rebuilt around branches, roles and reporting |
| `/solutions/delivery-operations` | Solution | Default title. Near copy of `/industries/last-mile-delivery`. | URL | Same as the first three |
| `/solutions/field-operations` | Solution | Default title. Near copy of `/industries/field-service`. | URL | Same |
| `/industries` | Industries index | Default title. Photo cards with stock images. | The eight industries | Vehicles parked along one road; each shows its daily problems and the exact features that help |
| `/industries/logistics-transport` | Industry | Default title. All eight pages share one layout. | URL, the real problems named in the copy | Own vehicle, a day's problems, features that answer each |
| `/industries/last-mile-delivery` | Industry | Default title | URL | Same pattern, different vehicle and problems |
| `/industries/education-transport` | Industry | Default title | URL | Same |
| `/industries/corporate-mobility` | Industry | Default title | URL | Same |
| `/industries/construction-assets` | Industry | Default title. **The hero photo has a stock-library watermark across it.** | URL | Same; photo removed |
| `/industries/field-service` | Industry | Default title. Uses a car-rental photo. | URL | Same |
| `/industries/government-fleets` | Industry | Default title. Uses a mining photo. | URL | Same |
| `/industries/specialized-fleets` | Industry | Default title | URL | Same |
| `/ai-intelligence` | AI page | Default title. Abstract claims ("Predictive", "94%") with nothing shown. | The idea "data in, next action out" | A real reading going in, the suggested action coming out, what data is used, and that a person decides. Only what the product does. |
| `/about` | Company | Default title. Invented claims (99.9% uptime, alerts in under 5 seconds, 1,000+ vehicles across countries). No people, no office. | Company facts in `data/company.ts` | Story, team, office, customers, led by photography. Photos and facts are requested as `[NEED]` items. |
| `/about/mission` | Mission | Default title. Thin (567 words), repeats About. | URL | One clear statement and how it shows up in the product |
| `/about/technology` | Technology | Default title. Claims SOC 2 Type II, AES-256, TLS 1.3, 99.9% with no evidence in the repo. | URL | How data travels from the vehicle to the screen, from the real architecture |
| `/about/fleet-intelligence` | Fleet intelligence | Default title. Repeats `/ai-intelligence`. | URL | Short page on reports and analytics, links to AI |
| `/about/why-las-mobility` | Why us | Default title. Generic comparison. | URL | Plain list of what is different, each one checkable in a demo |
| `/about/partners` | Partners | Default title. Partner categories with no named partners. | URL | Hardware the platform supports, and how to become a partner |
| `/careers` | Jobs | Default title. 212 KB of JavaScript. 13 roles in Bangalore, Singapore, Dubai and Mumbai; the registered office is Gurugram. Copy claims APAC and MENA enterprise deals and 50+ countries. | Roles list, application form and its API | Open roles first, then how we work and how to apply. Claims removed until confirmed. |
| `/contact` | Demo request | Eleven form fields. | The API and email flow | Name, phone, email, fleet size. Direct phone, email, address, what happens next, clear errors, success state, spam protection. |
| `/coming-soon` | Roadmap | Sits in the main menu beside finished products | URL | Short honest roadmap, moved to the footer and the Features menu |
| `/privacy` | Privacy policy | Carries a visible notice that it is a placeholder awaiting legal review | **All wording** | Typography and layout only |
| `/terms` | Terms | Same placeholder notice | **All wording** | Typography and layout only |
| 404 | Not found | Next.js default page | | Designed page with search-free, link-led recovery |
| Thank-you | After a form | Does not exist; success shows inside the form | In-form success | New `/thank-you` page for the demo form, not indexed |
| Login | App sign-in | **There is no login page in this project.** "Log in" links to `lasmobility-web.vercel.app/login`, which belongs to the product app (a separate Angular codebase). | The link and its `NEXT_PUBLIC_APP_URL` setting | Nothing here. See "Decisions for you". |
| `/api/book-demo` | Sends the demo request by email | Requires company and business type, which the new four-field form will not ask for | Microsoft Graph sending, rate limit, honeypot, recipients | Those two fields become optional; a timing check is added against bots |
| `/api/apply` | Sends job applications by email | None found | Everything | Nothing |
| `/sitemap.xml` | Sitemap | **Lists 12 of 43 pages** | | Generated from the full route list |
| `/robots.txt` | Robots | Fine | Rules | Adds the private preview path as disallowed |

## 2. Framework, shared parts, integrations, risks

**Framework.** Next.js 15.5 App Router, React 19, TypeScript. Tailwind 3 and SCSS modules side by side. Every page is statically prerendered; only the two API routes run on the server. Hosting is Vercel (per the README; there is no `vercel.json`).

**Libraries.** three.js with React Three Fiber, drei and postprocessing; Framer Motion; GSAP; Lenis smooth scrolling; MapLibre; react-simple-maps; Zustand; Zod; lucide icons. Framer Motion, GSAP and Lenis load on every page through the header and the smooth-scroll provider.

**Shared components.**
- Shell: `Navbar` (888 lines, six mega menus), `AnnouncementBar`, `Footer`, `Providers`, `NavProgress`, `SmoothScroll`, `ThemeSwitcher`, `ThemeLogo`.
- Conversion: `BookDemoModal`, `forms/*` (fields, phone field, pickers, dialog), `ContactForm`, `Chatbot`.
- Product demos worth keeping: `replica/*` (the dashboard demo), `rent360/Rent360Screens` (product screens in HTML and CSS), `modules/ModuleScreen`.
- 3D: `three/*` (27 files), used by `/experience` and `/rent360/experience`.

**Integrations.**
- Email: Microsoft Graph, app-only credentials, four environment variables. Demo requests go to three internal addresses, job applications to two, and both send an acknowledgement to the visitor.
- Login: external link to the product app, set by `NEXT_PUBLIC_APP_URL`.
- Chat: a scripted assistant inside the site. It has no backend and matches keywords. It currently quotes price plans (Starter, Professional, Enterprise) that appear nowhere else.
- Analytics: **none is installed on `main`.** A remote branch, `vercel/install-vercel-web-analytics-0xdilc`, adds Vercel Web Analytics and was never merged.
- Maps: OpenFreeMap tiles inside the dashboard demo.
- Fonts: Inter and Bricolage Grotesque from Google at build time; JetBrains Mono self-hosted.
- SEO: site-wide metadata, sitemap, robots. No canonical URLs on 39 pages, no structured data anywhere, and the social image is an SVG, which most networks will not show.

**Risks.**
1. Forms send real email. The live inbox is not touched in testing without telling you first; locally the credentials are absent, so nothing can be sent.
2. The rate limit lives in server memory. On Vercel each instance has its own, so it is weak. It stays as a first line; the honeypot and timing check carry the load.
3. The 3D pages need the old colour variables. They get a small compatibility layer when the old stylesheet is retired.
4. The only vector logo in the project, `public/logo.svg`, is a redrawn approximation that does not match the official artwork. The official logo exists only as PNG, here and in the product app. v2 uses a vector traced from the official 2500 px PNG, checked against it pixel by pixel.
5. Legal pages are placeholders and say so on the page. Launch needs counsel-approved text from you.
6. Unverified claims are spread across the site (list in section 3). v2 removes them; real figures are requested as `[NEED]` items.
7. A stash exists on `main` (`stash@{0}`, two story files). It is left alone.
8. Archivo is downloaded from Google during the build. If that fetch fails the build fails, so the font is self-hosted in v2.

## 3. Duplicates, thin pages, broken links, slow files, mobile problems

**Near-duplicate pages (same template, overlapping subject).**
- `/solutions/logistics-delivery` and `/industries/logistics-transport`
- `/solutions/school-transport` and `/industries/education-transport`
- `/solutions/employee-transport` and `/industries/corporate-mobility`
- `/solutions/delivery-operations` and `/industries/last-mile-delivery`
- `/solutions/field-operations` and `/industries/field-service`
- `/about/fleet-intelligence` and `/ai-intelligence`
- The nine feature pages, eight industry pages and six solution pages each share one layout.

**Thin pages.** `/about/mission` (567 words), `/about/fleet-intelligence` (575), `/about/why-las-mobility` (579), `/about/technology` (588), `/features` (590, no heading), `/coming-soon` (631, one item).

**Missing page titles.** 22 pages show the default title because they are client components and cannot export metadata: all of Solutions, Industries and About, plus AI and Careers. The nine feature pages have the brand twice.

**Broken links.**
- Footer: `/features#tracking`, `#safety`, `#fuel`, `#routes`, `#alerts`. None of these anchors exists; all five land at the top of `/features`.
- The footer newsletter form does nothing when submitted.
- The announcement bar's "Book demo" goes to `/contact` while every other demo button opens the dialog.

**Unverified claims to remove.** 50,000+ vehicles; 99.9% uptime (five places); 18% fuel saving; 42% safety improvement; 22% cost reduction; "SOC 2 Type II compliant"; "AES-256 and TLS 1.3"; "alerts in under 5 seconds"; "live in 24 to 48 hours"; "South Asia, Southeast Asia, the Middle East and Africa"; "50+ countries"; "enterprise deals across APAC and MENA"; "REST API and webhooks"; the chat's price plans; the AI page's 94%.

**Slow files.**

| File | Size | Where it loads |
|---|---|---|
| `hero-fleet-wide.mp4` / `hero-fleet-tall.mp4` | 8.5 MB / 4.2 MB | Homepage, autoplay |
| `models/concept-car.glb` | 1.7 MB | Homepage and `/rent360`, although neither shows 3D |
| three.js chunk | 673 KB | Same two pages |
| `rent360-film-1080.mp4` | 9.4 MB | `/rent360` (on play) |
| `logo-light.png` | 1.7 MB | Nothing; unused |
| `industry-delivery-van.avif`, `industry-construction.avif` | 643 KB, 464 KB | Industries, Solutions, menu thumbnails |
| Page JavaScript | 143 to 212 KB compressed per page | Every page |

Every page downloads 1.5 to 1.8 MB before any content of its own, mostly script and fonts.

**Mobile problems.**
- No page scrolls sideways at 390 px. That part is sound.
- Tap targets under 44 px on every page: 21 in the shared header and footer alone, up to 57 on feature pages.
- Text under 14 px on every page (up to 50 items on `/ai-intelligence`), and small all-caps labels on every page (55 on the homepage).
- The announcement bar is a moving ticker on phones.
- The chat button covers the lower right corner, over footer links and form buttons.
- The dashboard demo is hidden on phones, so the phone homepage has no product in it.
- Phone pages are very long: 13,482 px for `/rent360`, 12,134 px for `/careers`.

**Unused code and files (listed only; nothing is deleted without your OK).**
- 27 components that nothing imports, including `Hero`, `PricingSection`, `TestimonialsSection`, `StatsBar`, the whole `showcase/` folder, `ScrollStory`, `StoryStatic`.
- 24 files in `public/`, about 7.6 MB, including two hero videos, three dashboard JPEGs, `logo-light.png` and ten `*-premium.svg` files.
- After v2: the old page components, Framer Motion, GSAP and Lenis outside the 3D pages, and Tailwind if nothing still uses it.

## 4. Build order

Each step ends with a build, a link and form check, and screenshots at 390 px and 1440 px.

1. **Design system** on branch `website-v2`: tokens, type, header, menus, full-screen mobile menu, footer, buttons, links, fields, tabs, FAQ, tables, charts, vehicle illustrations, road line, demo call, mobile bar, all states. Private preview at `/preview/system`, not indexed.
2. **Homepage**, including the hero scene and its images. Saved as `/v2-reference` when approved.
3. **Hero visuals**: rendered city and vehicle sprites in AVIF and WebP, phone and desktop sizes, plus the photo list for the whole site.
4. **Features** index (cutaway), then the nine feature pages one at a time, each with its own demo.
5. **Rent360**, then **Solutions** and its six pages, then **Industries** and its eight pages.
6. **AI**, **About** and its five pages, **Careers**.
7. **Contact** and thank-you, 404, Coming Soon, the two 3D pages, Privacy, Terms.
8. **Site-wide**: titles, descriptions, canonical URLs, social image, sitemap, structured data, redirects.
9. **Testing**: six widths, three browser engines, keyboard, Lighthouse, contrast, reduced motion, console.
10. **Launch preparation**: no deploy until you type DEPLOY.

The old and new designs run side by side during the work (two layout groups), so the site builds and every URL answers at every step.

## 5. What the product really does (checked in the product source, 25 December 2026)

The website may claim only what is on this list. It was read from the product code in `Fleet_Management_Lasmobility` and `Lasmobility_Parser`; the app was not run, so anything that depends on configuration is marked.

**Safe to state**
- 46 standard reports in nine categories, a custom report builder, scheduled email delivery, export to PDF, Excel, CSV and Word.
- 23 named alert types: overspeed, idle, harsh braking, harsh acceleration, harsh cornering, ignition on and off, device online and offline, no GPS, power connected and disconnected, low vehicle battery, low device battery, geofence enter and exit, low fuel, refuelling, fuel theft, fuel sensor unavailable, SOS, panic button, tow. (Corrected 26 December 2026. An earlier version said 24 "rule types". These are alert types, not rules made in one form: the alert rule form offers 17 of them; geofence alerts are switched on at the geofence and fuel alerts come from fuel monitoring. High engine temperature is not counted: the product names it but marks it "future-ready" and no screen switches it on. A "custom threshold" rule is in the form but nothing evaluates it. The product also raises maintenance-due, missed-checkpoint and unknown-driver-key alerts, which the website does not count.)
- Alerts arrive in the app. Automation playbooks can send an email or call a webhook.
- Geofences in five shapes: circle, rectangle, polygon, hexagon, free-draw. (Corrected 26 December 2026: an earlier version of this list said six and included "square", which the product does not offer.)
- Trackers: Teltonika (Codec 8 and 8E), Concox GT06 and Galileosky. Sensors read through them: fuel level probes, Dallas temperature probes (up to four per vehicle), iButton and RFID driver keys, OBD and CAN data.
- Immobilizer: the command is queued, sent, and recorded when the device acknowledges it; it expires after 10 minutes. **The platform refuses the command while the vehicle is moving with the ignition on.** It needs its own permission and every use is logged.
- Driver identification by iButton or RFID. Driver score from overspeed and harsh acceleration and braking per 100 km, shown green, amber or red.
- Trips detected automatically, with replay and stoppage reports. Saved routes with ordered checkpoints, planned versus driven, and off-route detection (300 m by default).
- Fuel: refuel and theft detection, tank calibration, consumption analytics. Temperature: minimum and maximum limits per probe and no-data alerts.
- Maintenance schedules, expenses, documents with expiry, vendors, support tickets.
- AI: five analysis screens (Driver Intelligence, Risk and Anomalies, Fuel Efficiency, Fleet Utilization, Smart Insights) built on statistics and rules, with four fitted models (fuel use per vehicle, habitual stops, weekday demand, next service date). A chat assistant answers from fleet data with read-only lookups and can draft a support ticket, which a person must confirm. Nothing acts on its own.
- Rental: quotations, bookings by hour, day, week or month, a calendar, agreement, invoice and receipt PDFs, check-out and return inspections with photos and damage marked on a diagram, deposits, fines, damage claims, corporate accounts, leasing, approvals, branches. The check-out inspection comes before the handover, and the agreement PDF is issued at the handover with a signature line. The inspection, at check-out and at return, is acknowledged by a signature drawn on screen, by one-time code, or in person. (Corrected 26 December 2026: the on-screen signature and the one-time code belong to the inspection, not to the agreement.) A quotation does not hold the vehicle; a reservation does. Payments are recorded by staff.
- Platform: roles with per-module permissions, one database per franchise, white-label logo, theme and domain, 12 languages including Arabic right-to-left, sign-in with an authenticator app or an email or WhatsApp one-time code, audit logs. (Microsoft sign-in exists but the product limits it to LAS Mobility staff email domains, so the website does not offer it to customers. Corrected 26 December 2026.) One mobile app with Android and iOS projects.
- 27 vehicle types, from cars and buses to excavators and ambulances.

**Must not be claimed** (not found in the product)
- Route optimisation or live ETA. Stops are driven in the order entered. The `/features/route-optimization` URL stays, and the page describes route planning and checkpoints.
- Dash cam or any video. The page stays as "planned" and needs your confirmation.
- SMS, WhatsApp or push alerts. Door monitoring. Tyre management. A driver app.
- Online rental payments, a web booking portal, country-specific tax rules.
- A public API, ERP or fuel-card integrations. Ruptela or Queclink trackers.
- SOC 2, ISO 27001, any uptime, customer-count or savings figure.
- Immobilizing a moving vehicle, or "blocked while offline" (offline commands wait in the queue).

Two things for the product team, outside this website: the product's own login screen advertises "Route Optimisation", and the default plan prices in the catalogue (1,000, 2,000 and 3,000 rupees a year) look like placeholders.

## Decisions for you

1. **Login page.** The login screen is part of the product app, not this website. Restyling it means working in `Fleet_Management_Lasmobility`. Say if you want that as a separate task; nothing there is touched now.
2. **Light and dark switch.** Recommendation: drop it. v2 is one considered design that uses dark and light sections, which halves the testing and keeps the art direction tight. It is easy to add back.
3. **Duplicate pages.** The five Solutions and Industries pairs are kept as separate pages for now, as the rules say to keep all URLs. Merging each pair behind a permanent redirect would be better for search; say if you want it.
4. **Analytics.** None is installed. Say whether to add Vercel Web Analytics (the unmerged branch) or something else.
5. **Legal text.** The Privacy and Terms pages need approved wording before launch.
