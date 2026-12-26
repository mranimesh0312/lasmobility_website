import Link from "@/components/ui/NavLink";
import Icon from "@/components/ui/Icon";
import FilmPlayer from "./FilmPlayer";
import s from "./Film.module.css";

/**
 * The film and the 3D page. The words here describe only what the film shows.
 * Its screens were designed for the film; they are not the product pages
 * drawn in the walk-through above, and the text says so.
 *
 * The section can take focus (tabIndex -1) so that "Watch the film" on the
 * first screen moves the keyboard here too: the next Tab is the play button.
 */
export default function Film() {
  return (
    <section className={`section ${s.film}`} data-tone="ink" id="film" aria-labelledby="film-title" tabIndex={-1}>
      <div className={`wrap ${s.grid}`}>
        <div className={s.head}>
          <h2 id="film-title">The same journey as a short film.</h2>
          <p className="lead">One and a half minutes, with sound and English captions.</p>
        </div>

        <FilmPlayer />

        <div className={s.copy}>
          <p>
            It follows a rental from the showroom to the invoice, cutting between rendered scenes and demonstration screens.
            Those screens were designed for the film and use example data set in Dubai, in dirhams. The product&rsquo;s own
            pages are the ones drawn above.
          </p>
          <p className={s.weight}>
            The film loads only when you press play: about 5 MB on a phone, about 9 MB on a larger screen.
          </p>
          <p className={s.threeD}>
            <Link className={s.link} href="/rent360/experience">
              See the rental journey in 3D
              <Icon name="arrow-right" size={18} />
            </Link>
            <span>It is a heavier page, best opened on a laptop or desktop.</span>
          </p>
        </div>
      </div>
    </section>
  );
}
