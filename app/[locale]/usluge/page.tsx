import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Link from "next/link";

import { routing } from "../../../i18n/routing";
import { INDEXABLE, PERSON_ID, SITE } from "../../../lib/entity";
import { SERVICE_SLUGS, faqSchema, type FaqMsg, type ServiceMsg } from "../../../lib/services";
import FaqList from "../../components/FaqList";

import "../projekti/[slug]/case-study.css";

type Props = {
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "services" });
  const url = `${SITE}/${locale}/usluge`;

  return {
    title: { absolute: t("metaTitle") },
    description: t("metaDescription"),
    alternates: {
      canonical: url,
      languages: {
        en: `${SITE}/en/usluge`,
        bs: `${SITE}/bs/usluge`,
        "x-default": `${SITE}/en/usluge`,
      },
    },
    openGraph: {
      title: t("metaTitle"),
      description: t("metaDescription"),
      url,
      siteName: "Faris Zenunović",
      type: "website",
      locale: locale === "bs" ? "bs_BA" : "en_US",
      images: [{ url: `${SITE}/${locale}/opengraph-image`, width: 1200, height: 630, alt: t("heading") }],
    },
    twitter: {
      card: "summary_large_image",
      title: t("metaTitle"),
      description: t("metaDescription"),
      images: [`${SITE}/${locale}/opengraph-image`],
    },
    robots: INDEXABLE,
  };
}

/** The services hub: the three services as a ruled index, then the general questions. */
export default async function ServicesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("services");
  const tb = await getTranslations("caseStudy");
  const items = t.raw("items") as Record<string, ServiceMsg>;
  const faq = t.raw("faq") as FaqMsg;
  const url = `${SITE}/${locale}/usluge`;

  const facts = [
    { label: t("formatLabel"), value: t("formatValue") },
    { label: t("startLabel"), value: t("startValue") },
  ];

  const listSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${url}#services`,
    name: t("heading"),
    itemListElement: SERVICE_SLUGS.map((s, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "Service",
        "@id": `${url}/${s}#service`,
        name: items[s].name,
        description: items[s].short,
        url: `${url}/${s}`,
        provider: { "@type": "Person", "@id": PERSON_ID, name: "Faris Zenunović" },
      },
    })),
  };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: tb("breadcrumbHome"), item: `${SITE}/${locale}` },
      { "@type": "ListItem", position: 2, name: t("breadcrumb"), item: url },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(listSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema(faq, url)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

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
              <li aria-current="page">{t("breadcrumb")}</li>
            </ol>
          </nav>

          <h1 className="cs-hero__title">
            <span>{t("heading")}</span>
          </h1>

          <div className="grid-12 cs-hero__foot">
            <div className="cs-hero__text">
              <p className="lead">{t("lead")}</p>
              <div className="cs-actions">
                <Link href={`/${locale}#contact`} className="btn btn--primary">
                  {t("ctaButton")}
                </Link>
                <Link href={`/${locale}#projects`} className="btn btn--secondary">
                  {tb("breadcrumbProjects")}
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

      <section className="section--s" aria-labelledby="services-list">
        <div className="container">
          <h2 id="services-list" className="sr-only">
            {t("heading")}
          </h2>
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

      <section className="section--s" aria-labelledby="services-faq">
        <div className="container">
          <div className="head">
            <h2 id="services-faq">{t("faqHeading")}</h2>
          </div>
          <FaqList items={faq} />
        </div>
      </section>

      <section className="section--l" aria-labelledby="services-cta">
        <div className="container contact__intro">
          <h2 id="services-cta">{t("ctaHeading")}</h2>
          <p className="lead">{t("ctaText")}</p>
          <Link href={`/${locale}#contact`} className="btn btn--secondary">
            {t("ctaButton")}
          </Link>
        </div>
      </section>
    </>
  );
}
