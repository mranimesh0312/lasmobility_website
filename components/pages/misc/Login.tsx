import DemoButton from "@/components/shell/DemoButton";
import Button from "@/components/ui/Button";
import Need from "@/components/ui/Need";
import { SITE } from "@/data/site";
import s from "./Login.module.css";

/** The app's address without "https://", so the visitor can see where the link goes. */
const APP_HOST = new URL(SITE.appLoginUrl).host;

/**
 * A hand-over page. This website has no login of its own: accounts, passwords
 * and codes live in the product app. The page says so and links to the app's
 * sign-in page. It must never grow a form that takes a password or a code.
 */
export default function Login() {
  return (
    <section className={s.page} data-tone="night" aria-labelledby="login-title">
      <div className={`wrap ${s.grid}`}>
        <div className={s.copy}>
          <h1 id="login-title">Log in to LAS Mobility</h1>
          <p className="lead">Signing in happens in the fleet app, on its own page. This website never asks for your password.</p>
          <div className={s.go}>
            <Button href={SITE.appLoginUrl} icon="arrow-up-right">
              Continue to the app
            </Button>
            <p className={s.goNote}>
              Opens the app&rsquo;s own sign-in page, at <span className={s.host}>{APP_HOST}</span>.{" "}
              <Need>the app&rsquo;s permanent web address, if it will not stay on this one (it is set by NEXT_PUBLIC_APP_URL)</Need>
            </p>
          </div>
        </div>

        {/* The page's one drawing: a key on a ring, tagged with the app's icon. */}
        <svg className={s.key} viewBox="0 0 340 228" aria-hidden="true" focusable="false">
          <image href="/brand/las-mark.svg" x="44" y="120" width="96" height="96" />
          <rect className={s.tagEdge} x="44" y="120" width="96" height="96" rx="17" />
          <path className={s.metal} d="M132 50H306l12 10-12 10h-20v16h-18V70h-14v10h-18V70H132Z" />
          <circle className={s.bow} cx="96" cy="60" r="29" />
          <circle className={s.ring} cx="92" cy="100" r="30" />
        </svg>

        <dl className={s.facts}>
          <div>
            <dt>How you sign in</dt>
            <dd>
              With your LAS Mobility account. The app can ask for a second step: a code from an authenticator app, or a one-time code by
              email or WhatsApp. LAS Mobility staff sign in with Microsoft.{" "}
              <Need>
                confirm that Microsoft sign-in is only for LAS Mobility staff accounts (the app&rsquo;s code limits it to staff domains), or say
                who else can use it
              </Need>
            </dd>
          </div>
          <div>
            <dt>No account yet?</dt>
            <dd>Ask your fleet administrator, the person who manages LAS Mobility at your company. They add users and set what each one can see.</dd>
          </div>
          <div>
            <dt>Not a customer yet?</dt>
            <dd>
              See the product on a call first.
              <span className={s.demo}>
                <DemoButton source="login page" variant="secondary">
                  Book a demo
                </DemoButton>
              </span>
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
