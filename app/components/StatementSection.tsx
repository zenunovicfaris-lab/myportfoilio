import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";

import PortraitReveal from "./PortraitReveal";

// Platforms Faris has worked with, set in type. The names are the ones the old
// logo marquee carried.
const PLATFORMS = [
  "Adventure Gamers",
  "Bitcoinist",
  "ClickOut Media",
  "CryptoNews",
  "Esports",
  "HealthStatus",
  "HTMQ",
  "ICOBench",
  "Imperia",
  "NewsBTC",
  "Uvezi",
  "VideoGamer",
  "99Bitcoins",
];

/** Split: the portrait beside what Faris does, where to read more and who with. */
export default function StatementSection() {
  const t = useTranslations("hero");
  const locale = useLocale();

  return (
    <section className="section" aria-labelledby="about-statement">
      <div className="container grid-12 about">
        <figure className="plate about__portrait">
          <PortraitReveal
            portraitAlt="Faris Zenunović"
            underAlt={t("deskAlt")}
            hint={t("penHint")}
            active={t("penActive")}
            reset={t("penReset")}
          />
        </figure>

        <div className="about__body">
          <h2 id="about-statement">{t("description")}</h2>
          <div className="about__links">
            {/* Internal link to the entity home */}
            <Link href={`/${locale}/o-meni`} className="link">
              {t("aboutLink")}
            </Link>
          </div>
          <p className="label" style={{ marginTop: "var(--space-xl)" }}>
            {t("platformsLabel")}
          </p>
          <ul className="names">
            {PLATFORMS.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
