import Icon from "@/components/ui/Icon";
import { COMPANY } from "@/data/company";
import ApplyForm from "./ApplyForm";
import { APPLY_SHEET_ID } from "./roles";
import s from "./HowToApply.module.css";

/**
 * What happens to an application, as /api/apply does it: the form is posted,
 * one email takes it to the hiring team with the resume attached, another
 * acknowledges it to the applicant. The last line is the promise the
 * acknowledgement email itself makes.
 */
const STEPS = [
  {
    title: "You send the form",
    text: "Choose the role and add your name, email, phone and resume. A LinkedIn profile, a portfolio and a cover letter are optional.",
  },
  {
    title: "Two emails go out",
    text: `One takes your details and your resume to the hiring team at ${COMPANY.brand}. The other comes to you, to say the application has arrived.`,
  },
  {
    title: "The team reviews your profile",
    text: "If your experience matches what the role asks for, we will get back to you.",
  },
];

export default function HowToApply() {
  return (
    <section className="section" data-tone="ink" aria-labelledby="apply-title">
      <div className="wrap">
        <div className={s.head}>
          <h2 id="apply-title">How to apply</h2>
          <p className="lead">One form, on this page. There is no account to create.</p>
        </div>

        <ol className={s.steps}>
          {STEPS.map((step, i) => (
            <li key={step.title}>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
              {i < STEPS.length - 1 ? <Icon name="arrow-right" size={20} className={s.next} /> : null}
            </li>
          ))}
        </ol>

        <div className={s.sheet} data-tone="white" id={APPLY_SHEET_ID}>
          <div className={s.side}>
            <h3 id="apply-form-title">Application form</h3>
            <p>Role, name, email, phone and resume are needed. The rest is optional.</p>
            <p>Applying for more than one role? Send the form once for each, up to three in an hour.</p>
          </div>
          <ApplyForm />
        </div>

        <p className={s.open}>
          No role here that fits? Email your resume to <a href={COMPANY.emailHref}>{COMPANY.email}</a> and say what work you are looking for.
        </p>
      </div>
    </section>
  );
}
