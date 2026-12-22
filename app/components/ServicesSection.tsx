import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";

import { SERVICE_SLUGS, type ServiceMsg } from "../../lib/services";

import "../[locale]/projekti/[slug]/case-study.css";

/** The three services as a ruled index, each row a link to its own page. */
export default function ServicesSection() {
  const t = useTranslations("services");
  const locale = useLocale();
  const items = t.raw("items") as Record<string, ServiceMsg>;

  return (
    <section id="services" className="section" aria-labelledby="services-heading">
      <div className="container">
        <div className="head">
          <h2 id="services-heading">{t("homeHeading")}</h2>
          <p className="lead">{t("homeLead")}</p>
        </div>
        <ul className="cs-more" role="list">
          {SERVICE_SLUGS.map((s) => (
            <li key={s}>
              <Link href={`/${locale}/usluge/${s}`} className="cs-more__link">
                <span className="cs-more__name">{items[s].name}</span>
                <span className="label cs-more__kind">{items[s].short}</span>
                <span className="label cs-more__figure">{t("readMore")}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
