# Test report: website v2

Tested on 26 December 2026, on this computer, against the production build of the branch `website-v2` (`next build`, then `next start`). Nothing here was measured on real hosting: that needs the preview link (see `V2-LAUNCH.md`).

## 1. Summary

| Area | Result |
|---|---|
| Production build | Passes. 46 addresses: 44 pages for visitors, the 404 page, and an internal design sheet that answers 404 on the live site. |
| Layout | {{SUM_LAYOUT}} |
| Links | 121 internal links and 79 in-page anchors checked. None broken. |
| Menus, dialogs, forms, buttons | {{SUM_INTERACTION}} |
| Keyboard | Every page tabbed from top to bottom at desktop and phone width: 7,716 stops, each visible, on screen and with a focus ring. |
| Reduced motion, contrast, alt text | Nothing moves with "reduce motion" on. No text under AA contrast. No picture without a description. |
| Console errors | None, on any page, in any engine. |
| Lighthouse mobile (this computer) | {{SUM_LIGHTHOUSE}} |
| Search and sharing | Every page has its own title and description, a canonical address, a share picture and structured data. `robots.txt` and `sitemap.xml` are correct. No address was removed, so no redirects were needed. |
| [NEED] markers | None visible to visitors. 63 are waiting in `V2-NEEDS.md`. |

### Where the site does not yet meet your rules

{{MISSES}}

### What could not be tested on this computer

- A real iPhone, a real Mac in Safari, and any screen reader.
- Email delivery end to end. The forms were tested up to the point where the server would send; this computer holds no mail credentials, so nothing could leave it.
- Real hosting: speed from Vercel's network, the `www` redirect, and the settings in the Vercel project.

All three become possible with the preview link.

## 2. How it was tested

| What | How | Covers |
|---|---|---|
| Layout at six widths | Each page opened at 360, 390, 430, 768, 1024 and 1440 px. Two measurements: does the page scroll sideways, and is anything a visitor should see cut off by the screen edge or drawn outside its column. | 46 addresses × 6 widths × 3 engines |
| Browser engines | Chrome 159 (the installed browser), and the Safari and Firefox engines that ship with Playwright 1.49 (WebKit 18.2, Firefox 132). | See the limits below |
| Links | Every internal link on every page requested once; every `#anchor` looked for in the page it points to. | 121 links, 79 anchors |
| Menus and dialogs | Header menus by click, hover and keyboard; the phone menu by touch and keyboard; the demo dialog; the questions box; the bar at the foot of a phone screen. | 28 checks in each engine |
| Buttons and choices in pages | Every button, choice, slider, select and disclosure inside every page's content pressed once: by mouse at 1440 px and by touch at 390 px. | 43 pages (the two 3D tours separately) |
| Forms | Demo request (dialog and Contact page) and job application: empty, wrong and valid entries. A pass is counted only when the server's own answer says email was held back. | 7 checks in each engine |
| Keyboard | Tab through each page from the first stop to the footer: every stop is visible, on screen and shows a focus ring; nothing traps focus. | Every page at 1440 and 390 px |
| Reduced motion | Each page loaded with the "reduce motion" setting on, then asked what is still animating. | Every page at 390 and 1440 px |
| Contrast and structure | Colour of each piece of text against its background (WCAG AA: 4.5:1, or 3:1 for large text), one `h1`, heading order, pictures without a description, duplicate ids, tap targets under 44 px, text under 14 px. | Every page at 390 and 1440 px |
| Scripts off | Pages loaded with JavaScript switched off and compared with the normal page, heading by heading. | 11 pages, one of each kind |
| Lighthouse | Mobile profile, every page, production build, one run each. | Section 3.2 |
| Search and sharing | Title, description, canonical address, share picture, structured data on every page; `robots.txt`; `sitemap.xml`; the 404 page. | Every page |

### Limits you should know about

- **Safari.** The Safari engine available on Windows does not draw this font's weight and width settings (measured: a heading is 516 px wide there at every weight, and 554 to 646 px in Chrome and Firefox). So headings in my Safari-engine screenshots are lighter and narrower than a real iPhone or Mac shows. Layout, scripts and forms were still checked in that engine. **The look on a real iPhone and a real Mac has to be checked by eye on the preview link.**
- **Firefox on phones.** Firefox has no phone emulation; a narrow window is the test, and its "touch" presses are mouse clicks.
- **Real devices and screen readers.** None was used. Names, roles and keyboard order were checked by script.
- **Lighthouse on this computer.** Measured with software rendering, because the default headless mode stalls on this machine's graphics card. A simulated phone on this machine cannot paint faster than about 2.7 seconds whatever the page, so the LCP figures here sit above what real hosting will show. The local server also compresses less than Vercel does (gzip, not Brotli), so the weights here are a little high. The preview link gives the true figures.
- **Email.** Not tested end to end, as above.
- **Contrast** is read from flat background colours. Text over a picture or a drawn shape is judged by eye; where the script and my eye disagreed, section 3.6 says so.

## 3. Results

### 3.1 Before and after, page by page

{{TABLE_BEFORE_AFTER}}

### 3.2 Lighthouse mobile, every page

{{TABLE_LIGHTHOUSE}}

### 3.3 Three browser engines, six widths

{{TABLE_ENGINES}}

### 3.4 Links

{{LINKS}}

### 3.5 Menus, dialogs, forms and buttons

{{INTERACTION}}

### 3.6 Keyboard, focus, contrast, alt text, reduced motion, scripts off

{{ACCESS}}

### 3.7 The two 3D tours

{{TOURS}}

## 4. Search and sharing

{{TABLE_META}}

{{SEO_NOTES}}

{{SECTION_5}}

## 6. Not tested

| Item | Why | When it can be |
|---|---|---|
| Real iPhone and iPad (Safari) | No device here; the Safari engine on Windows does not draw the font's weight and width. | On the preview link, by you. |
| Real Mac (Safari) | Same. | On the preview link, by you. |
| Screen readers (VoiceOver, TalkBack, NVDA) | Not installed here. Names, roles, focus order and live announcements were checked in the code and by script. | Any time; say if you want it done on the preview. |
| Email delivery (staff email and the automatic reply) | No mail credentials on this computer; previews hold email back by design. | After launch, with your go-ahead for one test of each form. |
| Speed on real hosting | Local server only. | On the preview link: I run Lighthouse on every page there. |
| `lasmobility.com` ↔ `www` redirect with the new site | It is a setting in the Vercel project. | After you choose the main address. |
| Vercel settings (environment variables, domains) | The Vercel tool on this computer is signed in to a different account. | By you, from the checklist in `V2-LAUNCH.md`. |
| Old browsers | Only current engines were run. The styles use features that reached all three engines during 2023, so an older browser may show a plainer layout. | Say if a specific old browser matters to your customers. |
| The product app's own sign-in page | Not part of this website, and you told me not to touch authentication. The Log in link was checked: it opens the app's sign-in address, which answers. | Not planned. |

## 7. Every [NEED] item

All 63 are listed word for word, by page, in `V2-NEEDS.md`, with the 16 decisions that are yours. By area:

| Area | Facts wanted | Pages |
|---|---|---|
| Features | 25 | all 9 feature pages (the hub has none) |
| About | 22 | all 6 |
| Careers | 5 | 1 |
| Contact, thank-you, coming soon, log in | 7 | 4 |
| Solutions | 2 | the hub and Enterprise fleet |
| AI Intelligence | 2 | 1 |
| Home, the Features hub, Rent360, Industries (all 9), the two 3D tours, Privacy, Terms, the other five Solutions pages | 0 | 21 |

15 photographs are wanted on 7 pages: `V2-PHOTOS.md`, Part 2.

None of these is visible to a visitor. A marker is printed only on a development server; in the production build the sentence around it reads whole without it. Checked on every page of the production build: 0 markers shown (the internal design sheet prints one as a sample).

## 8. Known issues left

{{KNOWN}}
