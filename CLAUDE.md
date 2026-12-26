# LAS Mobility website

Next.js App Router site for LAS Mobility (fleet management and Rent360). Plan and audit: `V2-PLAN.md`. Open content gaps: `V2-NEEDS.md`.

## Website v2 rules

- Goal: a global enterprise-level website for LAS Mobility. Not a template, not AI-looking.
- Approved style: `/v2-reference/index.html`. Study it at 390px and 1440px before design work.
- Colours: the standard LAS theme only, from the old site's and the product app's variables (`styles/v2/tokens.css`, part 1). Dark: graphite `#191C21`, `#1F2329`, `#2B3038`, `#363C45`, accent `#6CABAE`, text `#E9ECF1`. Light: `#F0F6FF`, `#E4EEF8`, `#FFFFFF`, accent `#0EA5A8`, text `#0B1628`. No new colours. Both modes must work on every page. Warning and danger colours only for alerts.
- Font: Archivo, wide (116%) headings, normal body.
- Every page gets its own layout and one main visual.
- Avoid: gradient blobs, glass cards, identical icon cards, tiny all-caps labels, 01/02/03 numbering, one coloured word in headlines, fade-up on every section, moving announcement text, generic stock photos.
- Copy: short, plain, specific. Never invent clients, reviews, awards or numbers. Mark gaps `[NEED: ...]`.
- Mobile first: test 360, 390, 430, 768, 1024, 1440px. No sideways scroll or overlaps. Body 16px+, tap targets 44px+.
- Speed: Lighthouse mobile 90+, LCP under 2.5s, CLS under 0.1, first screen under 500 KB. No Three.js or autoplay video except on the 3D Experience page.
- Accessibility: WCAG 2.2 AA, keyboard navigation, reduced motion.
- Keep all URLs, forms, login, chat, analytics and SEO working.
- After each page: build, test links and forms, take screenshots at 390px and 1440px, fix the 3 weakest points, show me, then stop.
- Never deploy or merge unless I say so.
