import { useTranslations } from "next-intl";

/**
 * Banner hero: the name and the role as one two-line head, the second line a step
 * quieter, then one sentence and the two actions. The project rail starts right
 * under it, so the work is on the first screen.
 */
export default function HomeHero() {
  const t = useTranslations("hero");

  return (
    <section id="about" className="hero" aria-labelledby="hero-name">
      <div className="container">
        <h1 id="hero-name" className="hero__name">
          <span>Faris Zenunović</span>
          <span className="hero__role">{t("roleLine")}</span>
          {/* whitespace-normal: the hidden text wraps inside its 1px box instead of running one long line */}
          <span className="sr-only whitespace-normal">{t("srOnly")}</span>
        </h1>

        <div className="grid-12 hero__foot">
          <div className="hero__text">
            <p className="lead hero__lead">{t("lead")}</p>
            <div className="hero__actions">
              <a href="#contact" className="btn btn--primary">
                {t("ctaContact")}
              </a>
              <a href="#projects" className="btn btn--secondary">
                {t("ctaPortfolio")}
              </a>
            </div>
          </div>

          {/* Two plain facts: a list, not a dl, since each line is its own label and value */}
          <ul className="hero__facts" role="list">
            <li>{t("location")}</li>
            <li>{t("available")}</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
