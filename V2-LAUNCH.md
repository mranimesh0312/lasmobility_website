# Launch: website v2

Status: prepared, **not deployed**. Nothing has been pushed, merged or published. The new site exists only on this computer, on the branch `website-v2`. The live site is unchanged.

Two words from you move it forward:

| You type | What I do | What changes for visitors |
|---|---|---|
| **PREVIEW** | Push the branch to GitHub so Vercel builds a private preview address. | Nothing. Production is not touched. |
| **DEPLOY** | Merge the branch into `main` and push. Vercel puts it on `lasmobility.com`. | The new site is live. |

Until then the finished site runs on this computer: **http://localhost:3211** (the production build, with form email held back). It stops if the computer restarts. To start it again, open PowerShell in the project folder and run:

```
git checkout website-v2
npx next build
$env:VERCEL_ENV = "preview"; npx next start -p 3211
```

The middle line takes about three minutes. The last line keeps running; leave the window open.

## 1. Preview link

A preview link on the internet needs one push to GitHub. I have not done that, because a push is a form of publishing and you told me not to deploy without your word.

When you type PREVIEW:
1. I push `website-v2` to GitHub. Nothing is merged.
2. Vercel builds it at its own preview address. (I believe the project is connected to GitHub, because a Vercel bot branch exists there. If no preview appears, I stop and tell you.)
3. I check the preview on real hosting: every page loads, forms answer, Lighthouse for each page. I send you the link and the results.

The preview holds form email back, so testing the forms there sends nothing to the staff inboxes.

Two things can only be checked on the preview link, and are yours to look at: the site on a real iPhone, and on a real Mac in Safari (see the limits in the test report).

## 2. Launch checklist

Done on this computer:

{{CHECKLIST_DONE}}

Yours to decide or confirm before DEPLOY:

| Item | What I found | What you need to do |
|---|---|---|
| Which address is the main one | Today `lasmobility.com` forwards to `www.lasmobility.com` with a temporary redirect (307). The sitemap, canonical links and share links (old site and new) all name `lasmobility.com`. Search engines are being told two different things. | Pick one. Either set `lasmobility.com` as the primary domain in Vercel (Project → Settings → Domains), or tell me to switch the site to `www` (one line in `data/site.ts`). |
| Privacy and Terms | Carried over word for word, as you asked. Both still say they are placeholders and carry no date. | Supply approved legal text, or confirm the placeholders may go live. |
| Email settings | The forms send through Microsoft Graph. Four settings must exist in Vercel for Production: `MICROSOFT_GRAPH_TENANT_ID`, `MICROSOFT_GRAPH_CLIENT_ID`, `MICROSOFT_GRAPH_CLIENT_SECRET`, `MICROSOFT_GRAPH_FROM_EMAIL`. I could not read the website's Vercel project from this computer: the Vercel tool here is signed in to an account that holds the product app, not the website. | Open Vercel → the website project → Settings → Environment Variables and confirm the four names exist for Production. Do not send me the values. |
| Settings that must stay unset | `NEXT_PUBLIC_SHOW_NEEDS` shows the [NEED] markers to visitors if set to 1. `SEND_MAIL_IN_PREVIEW` and `BOOK_DEMO_SEND_IN_DEV` let test servers send real email. | Confirm none of the three is set in Vercel. |
| Address in emails | `NEXT_PUBLIC_SITE_URL` is used for links inside the demo-request emails. | Confirm it is set to the address you picked above, or unset. |
| App address for "Log in" | The Log in link goes to the product app. It uses `NEXT_PUBLIC_APP_URL` if set, otherwise `https://lasmobility-web.vercel.app`, which answered when I checked. | Set `NEXT_PUBLIC_APP_URL` if the app has a permanent address. |
| Analytics | None is installed on the old site and none was added. An unmerged branch on GitHub adds Vercel Web Analytics. | Say which analytics you want, if any. |
| Redirects | No address was removed or renamed: all 42 old pages answer at the same address. So no redirects were needed and none were added. | Nothing. |
| Content gaps and decisions | Listed in `V2-NEEDS.md`: 16 decisions, 63 facts. None is visible to visitors. | Answer what you can; the pages fill in as you do. Decisions 1 to 8 change what a visitor reads. |
| Old files | Old pages, images and packages the new site no longer uses are listed in `V2-TEST-REPORT.md`, section 5. Nothing was deleted. | Say which may be deleted. |
| Test to the live inbox | After launch, one test demo request and one test job application are needed to prove email delivery. They send real email to the staff inboxes. | I will tell you before sending either. |

## 3. What happens when you type DEPLOY

1. I note the address of the current production deployment (the rollback target).
2. I merge `website-v2` into `main` and push. Vercel deploys production.
3. I check the live site (section 5) and report anything wrong.

## 4. Rollback

Fastest, no code involved (about a minute):
1. Vercel → the website project → Deployments.
2. Find the last deployment from before the launch.
3. Open its menu → **Instant Rollback** (or "Promote to Production"). The old site is live again.

Then make git match, so the next deploy does not bring v2 back by accident:
- `git revert -m 1 <the merge commit>` on `main`, then push. This keeps the history and the v2 branch.

Nothing old was deleted: `main` before the merge is the old site as it is today, and inside v2 the old pages are kept under `app/(legacy)/_retired/`.

## 5. Checks after launch

- Home, Features, Rent360, Contact and one page of each kind load on a phone and a desktop.
- `/sitemap.xml` and `/robots.txt` list the new pages.
- A wrong address shows the new 404 page with status 404.
- Both `lasmobility.com` and `www.lasmobility.com` end on the address you chose, with a permanent redirect.
- Book a demo and the job application: with your go-ahead, one test each; confirm the staff email and the acknowledgement email arrive.
- Log in opens the product app's sign-in page.
- The questions box opens and answers.
- No console errors; Lighthouse mobile on the live address for every page.
- `/preview/system` (the internal design sheet) answers 404 on the live site.
- Search Console: resubmit the sitemap.
