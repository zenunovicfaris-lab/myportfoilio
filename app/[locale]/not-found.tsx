import type { Metadata } from "next";
import Link from "next/link";
import { useLocale } from "next-intl";

// Kept here rather than in messages/*.json: three strings per language, used
// nowhere else.
const COPY = {
  bs: {
    head: "Stranica nije pronađena",
    text: "Ova adresa ne postoji ili je stranica premještena.",
    home: "Na početnu",
    projects: "Pogledaj projekte",
  },
  en: {
    head: "Page not found",
    text: "This address does not exist, or the page has moved.",
    home: "Back to home",
    projects: "See projects",
  },
} as const;

// Without this the 404 inherits the home page title from the layout. Static and the same
// in both languages: reading the locale here calls headers() on /foo.php-style paths,
// which reach this boundary from a static route and turned the 404 into a 500.
export const metadata: Metadata = {
  title: "404",
  robots: { index: false, follow: true },
};

/** The localized 404: the same two-line head as the home page, one sentence, two ways on. */
export default function NotFound() {
  const locale = useLocale();
  const c = locale === "bs" ? COPY.bs : COPY.en;
  const home = locale === "bs" ? "/bs" : "/en";

  return (
    <section className="hero" aria-labelledby="notfound-heading" style={{ paddingBlock: "var(--space-3xl) var(--section-gap)" }}>
      <div className="container">
        <h1 id="notfound-heading" className="hero__name">
          <span>404</span>
          <span className="hero__role">{c.head}</span>
        </h1>
        <div className="grid-12 hero__foot">
          <div className="hero__text">
            <p className="lead hero__lead">{c.text}</p>
            <div className="hero__actions">
              <Link href={home} className="btn btn--primary">
                {c.home}
              </Link>
              <Link href={`${home}#projects`} className="btn btn--secondary">
                {c.projects}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
