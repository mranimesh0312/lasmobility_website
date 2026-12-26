import Button from "@/components/ui/Button";
import Later from "@/components/ui/Later";
import { COMPANY } from "@/data/company";
import { COMPANY_LINKS } from "@/data/site";
import { ApplyProvider } from "./ApplyContext";
import HowToApply from "./HowToApply";
import HowWeWork from "./HowWeWork";
import RolesBoard from "./RolesBoard";
import { APPLY_SHEET_ID, ROLES, TEAMS } from "./roles";
import s from "./CareersPage.module.css";

const ABOUT = COMPANY_LINKS.find((c) => c.href === "/about");

/**
 * /careers. The order is the owner's: open roles first, then how we work,
 * then how to apply. The roles board is the page's main visual and starts on
 * the first screen. The page's goal is an application, so it ends with a line
 * to the About page and has no demo call.
 *
 * The provider joins the board to the form: "Apply for this role" on a row
 * sets that role in the form further down.
 */
export default function CareersPage() {
  return (
    <ApplyProvider>
      <section className={s.top} data-tone="night" aria-labelledby="page-title">
        <div className="wrap">
          <div className={s.head}>
            <h1 id="page-title">Open roles</h1>
            {/* One line, so the list starts high. The link is the short way to the form for someone who has read the role already. */}
            <p className="lead">
              <span className="num">{ROLES.length}</span> roles in <span className="num">{TEAMS.length}</span> teams.{" "}
              <a href={`#${APPLY_SHEET_ID}`}>Apply on this page</a>.
            </p>
          </div>
          <RolesBoard />
        </div>
      </section>

      <Later>
        <HowWeWork />
      </Later>
      <Later>
        <HowToApply />
      </Later>
      <Later>
        <section className="section-tight" data-tone="teal" aria-labelledby="careers-end-title">
          <div className={`wrap ${s.end}`}>
            <div className={s.endText}>
              <h2 id="careers-end-title">Want to know the company first?</h2>
              <p>Read who makes {COMPANY.brand}, where it is registered and what it builds.</p>
            </div>
            <Button href={ABOUT?.href ?? "/about"} variant="secondary" icon="arrow-right">
              About {COMPANY.brand}
            </Button>
          </div>
        </section>
      </Later>
    </ApplyProvider>
  );
}
