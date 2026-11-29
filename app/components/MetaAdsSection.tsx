import Image from "next/image";
import { useTranslations } from "next-intl";

import { META_ADS_CLIENTS, type MetaAdsFeaturedMsg } from "../../lib/metaAds";

/**
 * Two campaigns with their figures and the Ads Manager crop, then every client as a
 * ruled table under the double rule. Client names stay proper nouns in each language.
 */
export default function MetaAdsSection() {
  const t = useTranslations("metaAds");
  const featured = META_ADS_CLIENTS.filter((c) => c.shot);

  return (
    <section id="ads" className="band" aria-labelledby="ads-heading">
      <div className="container">
        <div className="head">
          <h2 id="ads-heading">{t("heading")}</h2>
          <p className="lead">{t("description")}</p>
        </div>

        <div className="grid-12 results">
          {featured.map((c) => {
            const msg = t.raw(`featured.${c.id}`) as MetaAdsFeaturedMsg;
            return (
              <article key={c.id} className="result" aria-labelledby={`ads-${c.id}`}>
                <div className="result__head">
                  <h3 id={`ads-${c.id}`}>{c.name}</h3>
                  <p className="label">
                    {t(`clients.${c.id}`)}, {t("goalLabel").toLowerCase()}: {msg.goal.toLowerCase()}
                  </p>
                </div>
                <p>{msg.summary}</p>

                <dl className="figures">
                  {msg.metrics.map((m) => (
                    <div key={m.label}>
                      <dt className="sr-only">{m.label}</dt>
                      <dd>
                        <span className="figure-value">{m.value}</span>
                        <span className="label">{m.label}</span>
                      </dd>
                    </div>
                  ))}
                </dl>
                {msg.extra && <p className="label">{msg.extra}</p>}

                {c.shot && (
                  <figure className="plate">
                    <div className="plate__frame" data-kind="product">
                      <Image
                        src={c.shot.src}
                        alt={msg.caption}
                        width={c.shot.w}
                        height={c.shot.h}
                        quality={90}
                        sizes="(min-width: 60rem) 640px, 100vw"
                      />
                    </div>
                    <figcaption>{msg.caption}</figcaption>
                  </figure>
                )}
              </article>
            );
          })}
        </div>

        <div className="section--s" style={{ paddingBottom: 0 }}>
          <table className="table">
            <caption>{t("clientsLabel")}</caption>
            <thead>
              <tr>
                <th scope="col">{t("clientsLabel")}</th>
                <th scope="col">{t("industryLabel")}</th>
              </tr>
            </thead>
            <tbody>
              {META_ADS_CLIENTS.map((c) => (
                <tr key={c.id}>
                  <th scope="row">{c.name}</th>
                  <td>{t(`clients.${c.id}`)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="label" style={{ marginTop: "var(--space-md)" }}>
            {t("sourceNote")}
          </p>
        </div>
      </div>
    </section>
  );
}
