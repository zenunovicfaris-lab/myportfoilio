import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Link from "next/link";
import { notFound } from "next/navigation";

import { routing } from "../../../../i18n/routing";
import { INDEXABLE, PERSON_ID, SITE } from "../../../../lib/entity";
import { META_ADS_CLIENTS } from "../../../../lib/metaAds";
import type { CaseStudyMsg } from "../../../../lib/projects";
import {
  SERVICE_CAMPAIGNS,
  SERVICE_CASES,
  SERVICE_SLUGS,
  faqSchema,
  isServiceSlug,
  type ServiceMsg,
} from "../../../../lib/services";
import FaqList from "../../../components/FaqList";

import "../../projekti/[slug]/case-study.css";

type Props = {
  params: Promise<{ locale: string; slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => SERVICE_SLUGS.map((slug) => ({ locale, slug })));
}

/** Case study titles read "<client>: <kind of work>"; the index shows them apart. */
function splitTitle(title: string) {
  const m = title.match(/^(.+?)(?::|\s[-–])\s(.+)$/);
  return m ? { name: m[1], kind: m[2] } : { name: title, kind: "" };
}

const sentence = (text: string) => text.charAt(0).toLocaleUpperCase() + text.slice(1);
const isFigure = (r: { value: string }) => /\d/.test(r.value);

type Campaign = {
  goal: string;
  summary: string;
  metrics: { value: string; label: string }[];
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isServiceSlug(slug)) return {};
  const t = await getTranslations({ locale, namespace: "services" });
  const msg = (t.raw("items") as Record<string, ServiceMsg>)[slug];
  const url = `${SITE}/${locale}/usluge/${slug}`;

  return {
    // The layout's title template would append the name a second time.
    title: { absolute: msg.metaTitle },
    description: msg.metaDescription,
    alternates: {
      canonical: url,
      languages: {
        en: `${SITE}/en/usluge/${slug}`,
        bs: `${SITE}/bs/usluge/${slug}`,
        "x-default": `${SITE}/en/usluge/${slug}`,
      },
    },
    openGraph: {
      title: msg.metaTitle,
      description: msg.metaDescription,
      url,
      siteName: "Faris Zenunović",
      type: "website",
      locale: locale === "bs" ? "bs_BA" : "en_US",
      images: [{ url: `${SITE}/${locale}/opengraph-image`, width: 1200, height: 630, alt: msg.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: msg.metaTitle,
      description: msg.metaDescription,
      images: [`${SITE}/${locale}/opengraph-image`],
    },
    robots: INDEXABLE,
  };
}

export default async function ServicePage({ params }: Props) {
  const { locale, slug } = await params;
  if (!isServiceSlug(slug)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("services");
  const tc = await getTranslations("caseStudies");
  const tm = await getTranslations("metaAds");
  const tb = await getTranslations("caseStudy");

  const items = t.raw("items") as Record<string, ServiceMsg>;
  const msg = items[slug];
  const url = `${SITE}/${locale}/usluge/${slug}`;

  const cases = SERVICE_CASES[slug].map((s) => {
    const cs = tc.raw(s) as CaseStudyMsg;
    return { slug: s, ...splitTitle(cs.title), figure: cs.results.find(isFigure) ?? null };
  });
  const featured = tm.raw("featured") as Record<string, Campaign>;
  const clients = tm.raw("clients") as Record<string, string>;
  const campaigns = SERVICE_CAMPAIGNS[slug].map((key) => ({
    key,
    name: META_ADS_CLIENTS.find((c) => c.id === key)?.name ?? key,
    industry: clients[key],
    ...featured[key],
  }));
  const others = SERVICE_SLUGS.filter((s) => s !== slug);

  const facts = [
    { label: t("forLabel"), value: msg.forWho },
    { label: t("formatLabel"), value: t("formatValue") },
    { label: t("startLabel"), value: t("startValue") },
  ];

  // The provider is the site's one Person node, joined by @id.
  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#service`,
    name: msg.name,
    serviceType: msg.name,
    description: msg.metaDescription,
    url,
    areaServed: "Worldwide",
    availableLanguage: ["en", "bs"],
    provider: { "@type": "Person", "@id": PERSON_ID, name: "Faris Zenunović" },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: msg.name,
      itemListElement: msg.included.map((i) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: i.title, description: i.text },
      })),
    },
  };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: tb("breadcrumbHome"), item: `${SITE}/${locale}` },
      { "@type": "ListItem", position: 2, name: t("breadcrumb"), item: `${SITE}/${locale}/usluge` },
      { "@type": "ListItem", position: 3, name: msg.name, item: url },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema(msg.faq, url)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <article>
        {/* 1. Banner: the service as the head, the promise under it, the lead and the facts */}
        <header className="cs-hero">
          <div className="container">
            <nav aria-label="Breadcrumb" className="cs-crumbs">
              <ol role="list">
                <li>
                  <Link href={`/${locale}`} className="link link--quiet">
                    {tb("breadcrumbHome")}
                  </Link>
                </li>
                <li aria-hidden="true" className="cs-crumbs__sep">
                  /
                </li>
                <li>
                  <Link href={`/${locale}/usluge`} className="link link--quiet">
                    {t("breadcrumb")}
                  </Link>
                </li>
                <li aria-hidden="true" className="cs-crumbs__sep">
                  /
                </li>
                <li aria-current="page">{msg.name}</li>
              </ol>
            </nav>

            <h1 className="cs-hero__title">
              <span>{msg.name}</span>
              <span className="cs-hero__kind">{msg.title}</span>
            </h1>

            <div className="grid-12 cs-hero__foot">
              <div className="cs-hero__text">
                <p className="lead">{msg.lead}</p>
                <div className="cs-actions">
                  <Link href={`/${locale}#contact`} className="btn btn--primary">
                    {t("ctaButton")}
                  </Link>
                  <Link href={`/${locale}/usluge`} className="btn btn--secondary">
                    {t("allServices")}
                  </Link>
                </div>
              </div>

              <dl className="facts cs-facts">
                {facts.map((f) => (
                  <div key={f.label}>
                    <dt className="label">{f.label}</dt>
                    <dd>{f.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </header>

        {/* 2. What is included, one numbered row each */}
        <section className="section--s" aria-labelledby="svc-included">
          <div className="container grid-12 cs-work">
            <h2 id="svc-included" className="cs-work__head">
              {t("includedHeading")}
            </h2>
            <div className="cs-work__body">
              <ol className="rows cs-steps">
                {msg.included.map((item, i) => (
                  <li key={item.title}>
                    <span className="label mono cs-steps__n" aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div className="svc-item">
                      <h3>{item.title}</h3>
                      <p>{item.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* 3. Proof that already exists on the site: case studies or campaigns */}
        <section className="section--s" aria-labelledby="svc-proof">
          <div className="container">
            <div className="head">
              <h2 id="svc-proof">{t("proofHeading")}</h2>
            </div>

            {cases.length > 0 && (
              <ul className="cs-more" role="list">
                {cases.map((c) => (
                  <li key={c.slug}>
                    <Link href={`/${locale}/projekti/${c.slug}`} className="cs-more__link">
                      <span className="cs-more__name">{c.name}</span>
                      {c.kind && <span className="label cs-more__kind">{sentence(c.kind)}</span>}
                      {c.figure && (
                        <span className="label cs-more__figure">
                          {c.figure.value} {c.figure.label}
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            )}

            {campaigns.length > 0 && (
              <>
                <div className="grid-12 results">
                  {campaigns.map((c) => (
                    <div key={c.key} className="result">
                      <div className="result__head">
                        <h3>{c.name}</h3>
                        <p className="label">
                          {c.industry}, {tm("goalLabel").toLowerCase()}: {c.goal.toLowerCase()}
                        </p>
                      </div>
                      <p>{c.summary}</p>
                      <dl className="figures">
                        {c.metrics.map((m) => (
                          <div key={m.label}>
                            <dt className="sr-only">{m.label}</dt>
                            <dd>
                              <span className="figure-value">{m.value}</span>
                              <span className="label">{m.label}</span>
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  ))}
                </div>
                <p className="label proof-note">
                  <span>{t("proofAdsNote")}</span>
                  <Link href={`/${locale}#ads`} className="link">
                    {t("proofAdsLink")}
                  </Link>
                </p>
              </>
            )}
          </div>
        </section>

        {/* 4. How the work runs */}
        <section className="section--s" aria-labelledby="svc-process">
          <div className="container grid-12 cs-work">
            <h2 id="svc-process" className="cs-work__head">
              {t("processHeading")}
            </h2>
            <div className="cs-work__body">
              <ol className="rows cs-steps">
                {msg.process.map((step, i) => (
                  <li key={step}>
                    <span className="label mono cs-steps__n" aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <p>{step}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* 5. Questions, the same text the FAQPage schema carries */}
        <section className="section--s" aria-labelledby="svc-faq">
          <div className="container">
            <div className="head">
              <h2 id="svc-faq">{t("faqHeading")}</h2>
            </div>
            <FaqList items={msg.faq} />
          </div>
        </section>

        {/* 6. The other services */}
        <section className="section--s" aria-labelledby="svc-more">
          <div className="container">
            <div className="head">
              <h2 id="svc-more">{t("allServices")}</h2>
            </div>
            <ul className="cs-more" role="list">
              {others.map((s) => (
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

        {/* 7. The call to the free audit on the home page */}
        <section className="section--l" aria-labelledby="svc-cta">
          <div className="container contact__intro">
            <h2 id="svc-cta">{t("ctaHeading")}</h2>
            <p className="lead">{t("ctaText")}</p>
            <Link href={`/${locale}#contact`} className="btn btn--secondary">
              {t("ctaButton")}
            </Link>
          </div>
        </section>
      </article>
    </>
  );
}
