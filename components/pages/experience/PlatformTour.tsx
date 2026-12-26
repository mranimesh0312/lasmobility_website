import DemoCall from "@/components/shell/DemoCall";
import Later from "@/components/ui/Later";
import { FEATURES } from "@/data/site";
import First from "./First";
import Gate from "./Gate";
import Out from "./Out";

/**
 * /experience: the platform story in 3D. The page is a light first screen
 * until the start button is pressed; the tour, its code and its vehicle
 * model load after that and take the first screen's place.
 */
export default function PlatformTour() {
  return (
    <>
      <Gate
        tour="platform"
        after={
          <Out
            title="That was the tour. The detail is on the feature pages."
            text="Each page takes one part of what you just saw and shows it on the product's own screens."
            to={{ href: "/features", label: "See all the features" }}
            source="3D tour, platform"
            pages={FEATURES.filter((f) => f.status === "live").map((f) => ({ href: f.href, name: f.name, line: f.line }))}
          />
        }
      >
        <First
          layout="bleed"
          trail={[{ href: "/features", label: "Features" }]}
          here="3D tour"
          title="The platform in 3D"
          lead="Follow one vehicle from the road to the screen. This page is animated and heavier than the rest of the site, so it loads only when you press start."
          weight="About 2 MB to download: the 3D code and one vehicle model."
          notes={[
            "Best on a laptop or desktop. Phones get a simpler version of the same tour.",
            "The figures and screens in the tour are demonstration data.",
          ]}
          plain={{ href: "/features", label: "See the features", text: "Rather read it?", name: "the features page" }}
          still={{ name: "platform-tall", widths: [640, 960, 1280], width: 1280, height: 960 }}
          wide={{ name: "platform-wide", widths: [960, 1600, 2400], width: 2400, height: 1500 }}
          alt="The tour's first scene: a concept car standing in a dark studio."
          caption="A still from the tour's first scene."
        />
      </Gate>

      <Later>
        <DemoCall source="3D tour, platform" />
      </Later>
    </>
  );
}
