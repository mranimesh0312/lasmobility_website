# What the new website still needs from you

The new site prints nothing it could not check against the product. Where a fact, a decision or a photograph is missing, the page carries a marker written `[NEED: ...]`. Visitors never see a marker: it shows only on a development server. The sentence around it reads whole without it.

This file lists every marker (63 facts on 23 pages), plus the decisions that are yours. Photographs have their own file, `V2-PHOTOS.md`.

## 1. Decide before launch

These change what a visitor reads. Each has a default that is live in the build now.

| # | Decision | What the build does now | Where |
|---|---|---|---|
| 1 | **Which jobs are open.** The 17 roles come from the current live site. | Lists all 17 as open. | `/careers` |
| 2 | **Driver score: speeding.** The site says speeding counts towards the driver's score. In the product it stops counting once a driver has completed trips (fault 1 below). Either the product is fixed before launch, or I take speeding out of these sentences. | Describes the score as the product defines it. | `/features/driver-safety`, and one sentence each on the home page ("One truck, one day", 07:35), the Features hub, the Solutions pages and three Industries pages |
| 3 | **Three trip alerts** (trip not started, checkpoint missed, trip delayed). A note in the product code says none was raised before a fix made on 17 October 2026. Is that fix live for customers? | Shows the three alerts. | `/solutions` and the operation pages |
| 4 | **Driver key and the ignition.** Is the key read before the engine starts, or after? The opening sentence of the page depends on it. | Says the key read names the driver; says nothing blocks the engine. | `/features/driver-identification` |
| 5 | **The Rent360 film.** It is your film, unchanged. Its first frame says "AI-Powered Rental & Leasing Management", its screens are set in Dubai in dirhams, and a car maker's badge is visible. Keep it, re-cut it, or drop it. | Kept, behind a play button, with a line saying the film's screens were made for the film. | `/rent360` |
| 6 | **Privacy policy and terms.** The wording is untouched, as you asked. Both still describe themselves as placeholder text. | Old wording, new layout. | `/privacy`, `/terms` |
| 7 | **Job applications and the privacy policy.** The policy does not mention job applications or resumes. | The form says only that details and the resume are emailed to the hiring team. | `/careers` |
| 8 | **The emails the site sends.** The two automatic replies (demo request, job application) still carry the old wording: "AI-Powered Fleet Intelligence" and "within one business day". I did not change them, because they promise a reply time only you can promise. | Old wording. | `app/api/book-demo`, `app/api/apply` |
| 9 | **Web address.** `lasmobility.com` forwards to `www.lasmobility.com` today, but the site names the address without `www` everywhere (links in search results, the sitemap). Pick one. | Uses `https://lasmobility.com`. | `data/site.ts`, one line |
| 10 | **The Log in button.** It hands over to the product app at its Vercel address. Is there a permanent address for the app? | Uses the address the old site used. | `/login` |
| 11 | **Visitor statistics.** None is installed, on the old site or the new one. A branch that Vercel made to add Vercel Web Analytics was never merged. If you want numbers after launch, say which service. | Nothing installed. | whole site |
| 12 | **Naming the technology.** The Technology page names Apache Kafka and PostgreSQL once each, because an IT buyer asks. Say if you would rather not name them. | Named. | `/about/technology` |
| 13 | **What the product does not do.** The Why page lists seven things the product does not do today (route optimisation, video, SMS alerts, fuel cards, door sensing, online payments, a public API). It is there to earn trust. Say if you would rather not publish it. | Listed. | `/about/why-las-mobility` |
| 14 | **Galileosky and the immobilizer.** The product builds the immobilize command for Teltonika and Concox trackers only. | The table says "No" for Galileosky. | `/about/partners` |
| 15 | **Old files.** Every old page is kept, unrouted, in `app/(legacy)/_retired`. Section 5 of `V2-TEST-REPORT.md` lists what is no longer used. Nothing is deleted until you say so. | Kept. | repository |
| 16 | **Inside the two 3D tours, and the fleet board on the home page.** These are the scenes from the old site: the only 3D material there is. Each tour now sits behind a start button on a page in the new style, and I corrected the claims in them that the product does not support. Once a tour is started it still looks like the old site: the old typefaces, rounded pills, small capital labels inside the 3D scene. The rental tour's example data is set in Dubai, in dirhams with 5% VAT. Keep them as they are, have them restyled, or have the examples re-set in India. | Kept, with the old look inside. | `/experience`, `/rent360/experience`, the fleet board on `/` |
| 17 | **Colours: the standard theme, in two modes.** As you asked, every colour now comes from the standard LAS theme (the variables of the old site and of the product), and the dark and light modes are back, with the switch in the header (in the menu on phones). Dark is the default; a visitor's choice is kept under the same key as on the old site. Three things stay dark in light mode: the footer and the other deep bands, the picture at the top of the home page, and the product screens (the fleet board, both 3D tours, the drawn Rent360 screens), because the product's own default theme is dark. Say if any of these should turn light too, or if a first visit should follow the visitor's device setting instead of starting dark. | Dark by default; light on the switch. | every page |

## 2. Facts the pages are waiting for

Each line is the wording of a marker in the page. Answer in a sentence and I put it in. Where there is no answer, the page stays as it is: it already reads whole without the fact.

### Features

| Page | What is needed |
|---|---|
| `/features/live-tracking` | Typical time between position updates, if the business wants to quote one. |
| `/features/route-analytics` | How long trip history is kept, if the business wants to state it. |
| `/features/route-optimization` | Whether the 300 m off-route distance can be changed for a customer. |
| `/features/smart-alerts` | A high engine temperature alert is named in the product, but its rule form marks it “future-ready” and hides it. Say when customers can switch it on, and it joins this list as the 24th type. |
|  | Which alert types the business wants to say can start an automation playbook. |
|  | Which SOS or panic buttons the business supplies or has tested. |
| `/features/driver-safety` | Which speed limit the score counts against for a customer, and who can change it. |
|  | The change in speed that counts as harsh, if the business wants to quote one. |
|  | A fault found in the product: once a driver has completed trips, the scorecard leaves the speeding part of the score at 0 (its trip query does not read the seconds over the limit). Have it fixed before launch, or say so and speeding comes off this page. |
| `/features/driver-identification` | Whether the readers the business fits read a key before the ignition is on, or only after. |
|  | How an RFID card is registered against a driver: the driver form has a field for an iButton ID only. |
|  | Which readers, keys and cards the business supplies or has tested. |
|  | Whether Concox GT06 trackers can read driver keys, and Galileosky trackers RFID cards. |
| `/features/fuel-monitoring` | The smallest refuel or drop the business is willing to say will be detected. |
|  | Who makes the calibration table when a probe is fitted: the business, a partner or the customer. |
|  | Which fuel level probes the business supplies or has tested. |
|  | Whether Concox GT06 trackers can report a fuel level probe: the platform reads none from them today. |
| `/features/temperature-monitoring` | How often trackers are set to report with the ignition off, when a parked load still has to be watched. |
|  | Which temperature probes the business supplies or has tested. |
|  | Whether Concox GT06 trackers can report temperature probes: the platform reads none from them today. |
| `/features/dash-cam-dvr` | Camera makes and models to be supported. |
|  | Number of camera channels. |
|  | Where video is stored and how long it is kept. |
|  | Whether live view is in scope. |
|  | Target date for dash cam, or confirmation that there is none. |

### Solutions

| Page | What is needed |
|---|---|
| `/solutions` | Confirm that the three trip alerts shown here (trip not started, checkpoint missed, trip delayed) are live for customers: the product code says none was ever raised before a fix made on 17 October 2026. If the fix is not live, these alerts come off the Solutions pages. |
| `/solutions/enterprise-fleet` | Whether a large customer is set up as a franchise of its own, and on what terms. |

### AI Intelligence

| Page | What is needed |
|---|---|
| `/ai-intelligence` | Where the analysis runs and where fleet data is kept (country and hosting provider), in words we can publish. |
|  | Which language model service the assistant uses, where it runs and what it keeps, in words we can publish. |

### About

| Page | What is needed |
|---|---|
| `/about` | The year the company started, and the year LAS Tech Pvt. Ltd. was incorporated. |
|  | The CIN and GSTIN of LAS Tech Pvt. Ltd., if the business wants them printed here. |
|  | How many people work at the company, if the business wants to state it. |
|  | The countries or states where customers run the product today, with something to show for each. |
|  | Who supplies and fits trackers for a new customer (the business, a partner or the customer), and in which cities. |
|  | Who does the set-up, and how long it usually takes from the first call to a working fleet. |
|  | Support hours, and whether training is given at the start: by whom, and in which languages. |
|  | The founders and team leads who agree to appear here: name, role and one sentence each on what they do. No person is named on this page until then. |
|  | Whether visitors are welcome at this address, and at what hours. |
|  | Customers who have agreed in writing to be named: the company, what they run, and one sentence each that they have checked. No name or logo is printed until then. |
| `/about/mission` | The business to confirm this wording of the mission, or to replace it with its own. |
| `/about/technology` | Any security certification the company holds (for example ISO 27001 or SOC 2), with the certificate and its date, or confirmation that there is none. |
|  | How data is encrypted in transit and at rest, in words the business can back with evidence. |
|  | The cloud provider, and the region or country where customer data is stored. |
|  | A measured uptime figure and the period it covers, or the service level written into customer contracts. |
|  | Whether the mobile app is in the app stores today, and how a customer's team gets it. |
| `/about/fleet-intelligence` | The business to confirm the number of standard reports. The product's main list holds 46 in these nine categories; a second list in the product adds five more (Daily distance, Events, Activity, RAG, Road safety), which would make 51. |
| `/about/why-las-mobility` | The business to confirm that each of the seven can be shown on a demo call today, or to say which to take off the list. |
| `/about/partners` | The tracker models the business has fitted and tested, by make. The parser has handling of its own for the Teltonika FMC920 and FMB003. |
|  | The business to confirm whether a Galileosky tracker can be immobilized from the platform. The parser builds the command for Teltonika and Concox only, so the table says No. |
|  | The terms on which the business works with installers, resellers and white-label franchises today: who can apply, in which regions, and what each is offered. Until then this page says only what the platform does. |
|  | Partners who have agreed in writing to be named: installers, resellers or hardware suppliers, and the region each covers. No partner is named on this page until then. |

### Careers

| Page | What is needed |
|---|---|
| `/careers` | Confirm which roles are open today and their locations. |
|  | How the team is organised and how work is planned and reviewed, in a few true sentences. |
|  | Which roles are based at the Gurugram office, which in the cities listed, and the remote working policy. |
|  | Pay policy and benefits we can publish for each role. |
|  | The interview steps for each team, and how long a reply usually takes. |

### Contact, thank-you, coming soon and log in

| Page | What is needed |
|---|---|
| `/contact` | The reply time we can promise here, for example “within one business day”. |
|  | Office hours, and the hours the phone is answered, to print under this button. |
| `/thank-you` | The reply time we can promise here, for example “within one business day”. |
| `/coming-soon` | Confirm what the dash cam will do, so it can be listed here. The old page said: event-triggered clips; front, cabin and rear cameras; GPS position and speed on every clip; footage next to alerts. |
|  | Anything else that is planned and should be listed here, with one line on what it is. |
| `/login` | The app’s permanent web address, if it will not stay on this one (it is set by NEXT_PUBLIC_APP_URL). |
|  | Confirm that Microsoft sign-in is only for LAS Mobility staff accounts (the app’s code limits it to staff domains), or say who else can use it. |

Pages with nothing outstanding (21): `/`, `/features`, `/rent360`, `/rent360/experience`, `/experience`, `/solutions/logistics-delivery`, `/solutions/school-transport`, `/solutions/employee-transport`, `/solutions/delivery-operations`, `/solutions/field-operations`, `/industries`, `/industries/logistics-transport`, `/industries/last-mile-delivery`, `/industries/education-transport`, `/industries/corporate-mobility`, `/industries/construction-assets`, `/industries/field-service`, `/industries/government-fleets`, `/industries/specialized-fleets`, `/privacy`, `/terms`.

## 3. Photographs

15 photographs are wanted, on seven pages. The list, with subject, size and orientation for each, is Part 2 of `V2-PHOTOS.md`.

## 4. Faults found while checking the website's claims

The first five are in the product, where I changed nothing. The sixth is in the website's own job application endpoint.

1. **Driver scorecard, speeding part.** Once a driver has completed trips, the scorecard's main query does not read the seconds spent over the speed limit, so that part of the score is always 0. (`backend/internal/handlers/advanced_report_handler.go`, `DriverScorecard`.)
2. **Trip alerts.** A code comment says no trip alert was ever raised before a fix committed on 17 October 2026. Confirm the fix is deployed.
3. **Repeating trips.** A repeating trip can be started earlier than planned by the assignment step (`processAssignment`). Seen while reading the code; not tested.
4. **Overspeed severity.** Two places disagree on when an overspeed alert becomes critical: 1.25 times the limit in one, 1.3 times in the other.
5. **Alert rule form.** The form offers SMS and email switches on a rule. Nothing sends an SMS. The website does not claim SMS.
6. **Job application endpoint (website).** `/api/apply` counts an attempt against the limit of three an hour before it checks the form, and it has no hidden spam-trap field. The demo form has both protections. I left the endpoint as it was, because you asked for the application process to keep working unchanged.
