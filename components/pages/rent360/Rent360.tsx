import DemoCall from "@/components/shell/DemoCall";
import Later from "@/components/ui/Later";
import Film from "./Film";
import Included from "./Included";
import Questions from "./Questions";
import Together from "./Together";
import Walk from "./Walk";

/** The Rent360 page: one rental followed from enquiry to invoice, then the rest. */
export default function Rent360() {
  return (
    <>
      <Walk />
      <Later>
        <Included />
      </Later>
      <Later>
        <Together />
      </Later>
      <Later>
        <Film />
      </Later>
      <Later>
        <Questions />
      </Later>
      <Later>
        <DemoCall
          source="rent360"
          title="See Rent360 with your own rental desk in mind."
          text="Tell us how many vehicles you rent out and how you take bookings today. We will walk one of your rentals through it on a call."
        />
      </Later>
    </>
  );
}
