import ContactOffice from "@/components/pages/contact/ContactOffice";
import ContactTop from "@/components/pages/contact/ContactTop";
import Later from "@/components/ui/Later";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({
  title: "Contact and book a demo",
  description:
    "Book a demo of LAS Mobility with four details, or call or email us directly. Phone, email and the office address in Gurugram.",
  path: "/contact",
});

/* No demo call at the end of this page: the page is the form. */
export default function ContactPage() {
  return (
    <>
      <ContactTop />
      <Later>
        <ContactOffice />
      </Later>
    </>
  );
}
