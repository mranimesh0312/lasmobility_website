import Link from "@/components/ui/NavLink";
import DemoCall from "@/components/shell/DemoCall";
import Crumbs from "@/components/ui/Crumbs";
import Later from "@/components/ui/Later";
import First from "./First";
import Gate from "./Gate";
import Out from "./Out";
import s from "./Tour.module.css";

const TRAIL = [{ href: "/rent360", label: "Rent360" }];
const HERE = "3D tour";
const TITLE = "The rental journey in 3D";

/**
 * /rent360/experience: one rental followed in 3D. The page is a light first
 * screen until the start button is pressed; the journey, its code and its
 * vehicle model load after that and take the first screen's place.
 */
export default function RentalTour() {
  return (
    <>
      <Gate
        tour="rental"
        head={
          // The journey has no heading of its own: the page keeps its h1 above it.
          <section className={s.runHead} data-tone="ink" aria-labelledby="tour-title">
            <div className={`wrap ${s.runInner}`}>
              <Crumbs trail={TRAIL} here={HERE} />
              <h1 id="tour-title" className={s.runTitle}>
                {TITLE}
              </h1>
              <p className={s.runLine}>
                Scroll to follow one vehicle through a rental. The product screens in it use example data.{" "}
                <Link href="/rent360">The same journey on one page</Link>
              </p>
            </div>
          </section>
        }
        after={
          <Out
            title="That was one rental, start to finish."
            text="The Rent360 page follows the same rental on the product's own screens, and lists what else the rental desk covers."
            to={{ href: "/rent360", label: "See Rent360 on one page" }}
            source="3D tour, Rent360"
          />
        }
      >
        <First
          layout="split"
          trail={TRAIL}
          here={HERE}
          title={TITLE}
          lead="Follow one vehicle through a whole rental, from enquiry to invoice. This page is animated and heavier than the rest of the site, so it loads only when you press start."
          weight="About 2 MB to download: the 3D code and one vehicle model."
          notes={[
            "Best on a laptop or desktop, where each screen sits beside the scene.",
            "The figures and screens in the tour are demonstration data.",
          ]}
          plain={{ href: "/rent360", label: "Rent360 on one page", text: "Rather read it?", name: "the Rent360 page" }}
          still={{ name: "rental-road", widths: [640, 960, 1600], width: 1600, height: 1161 }}
          alt="A scene from the tour: the rented car on the road, with rings marking its position."
          caption="A still from the tour: the rented vehicle, tracked on the road."
        />
      </Gate>

      <Later>
        <DemoCall
          source="3D tour, Rent360"
          title="See Rent360 with your own rental desk in mind."
          text="Tell us how many vehicles you rent out and how you take bookings today. We will walk one of your rentals through it on a call."
        />
      </Later>
    </>
  );
}
