import Link from "next/link";
import { ArrowLeft, CalendarCheck } from "lucide-react";
import HomeExperience from "@/components/animations/HomeExperience";
import DemoButton from "@/components/rent360/DemoButton";
import s from "./Home.module.scss";

/** The animated 3D platform story on a page of its own, opened from the home hero. */
export default function ExperiencePage() {
  return (
    <div className={s.page}>
      <HomeExperience />

      <section className={s.close}>
        <div className={s.wrap}>
          <h2>
            Put your fleet
            <br />
            on one screen.
          </h2>
          <div className={s.closeRow}>
            <DemoButton source="experience-close" className={s.primary}>
              <CalendarCheck size={18} aria-hidden="true" /> Book a demo
            </DemoButton>
            <Link href="/" className={s.contact}>
              <ArrowLeft size={17} aria-hidden="true" /> Back to home
            </Link>
            <Link href="/features" className={s.contact}>
              Explore the platform
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
