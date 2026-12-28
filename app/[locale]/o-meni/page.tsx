import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Image from "next/image";
import Link from "next/link";

import { routing } from "../../../i18n/routing";
import {
  SITE,
  PERSON_ID,
  PERSON_URL,
  ORGANIZATION,
  ORG_URL,
  PROFILES,
  SAME_AS,
  KNOWS_ABOUT,
  EMAIL,
  TELEPHONE,
  IMAGE_WIDE,
  IMAGE_PORTRAIT,
  imageObject,
} from "../../../lib/entity";

import "./o-meni.css";

type Props = {
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "oMeni" });
  const isBS = locale === "bs";
  const url = `${SITE}/${locale}/o-meni`;

  return {
    // Absolute: the layout template would append the name a second time.
    title: {
      absolute: isBS
        ? "Ko je Faris Zenunović? | SEO i Meta Ads specijalista"
        : "Who is Faris Zenunović? | SEO and Meta Ads specialist",
    },
    description: t("lead"),
    keywords: isBS
      ? ["ko je Faris Zenunović", "Faris Zenunović", "Faris Zenunovic SEO", "SEO specijalist", "ZT Media", "Meta Ads specijalista"]
      : ["who is Faris Zenunovic", "Faris Zenunović", "Faris Zenunovic SEO specialist", "ZT Media", "Meta Ads specialist"],
    alternates: {
      canonical: url,
      languages: {
        bs: `${SITE}/bs/o-meni`,
        en: `${SITE}/en/o-meni`,
        "x-default": `${SITE}/en/o-meni`,
      },
    },
    openGraph: {
      title: isBS ? "Ko je Faris Zenunović? | SEO Specialist" : "Who is Faris Zenunović? | SEO Specialist",
      description: t("lead"),
      url,
      siteName: "Faris Zenunović",
      type: "profile",
      locale: isBS ? "bs_BA" : "en_US",
      // The 1200px-wide landscape image — Discover and large previews pull from here.
      images: [
        {
          url: IMAGE_WIDE.url,
          width: IMAGE_WIDE.width,
          height: IMAGE_WIDE.height,
          alt: t("photoAlt"),
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: isBS ? "Ko je Faris Zenunović?" : "Who is Faris Zenunović?",
      description: t("lead"),
      images: [IMAGE_WIDE.url],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}

export default async function OMeniPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("oMeni");
  const isBS = locale === "bs";
  const url = `${SITE}/${locale}/o-meni`;

  // ProfilePage wrapping the canonical Person node. The @id must stay byte-identical
  // to the one used in [locale]/layout.tsx and on the ZT Media site — that shared
  // identifier is what merges both sources into one entity in Google's graph.
  const profileSchema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${url}#profilepage`,
    url,
    inLanguage: isBS ? "bs-BA" : "en-US",
    name: isBS ? "Ko je Faris Zenunović?" : "Who is Faris Zenunović?",
    mainEntity: {
      "@type": "Person",
      "@id": PERSON_ID,
      name: "Faris Zenunović",
      alternateName: ["Faris Zenunovic", "Zenunović Faris"],
      url: PERSON_URL,
      mainEntityOfPage: url,
      description: t("lead"),
      image: [
        imageObject(IMAGE_WIDE, t("photoAlt")),
        imageObject(IMAGE_PORTRAIT, t("photoAlt")),
      ],
      jobTitle: "SEO Specialist",
      email: EMAIL,
      telephone: TELEPHONE,
      worksFor: ORGANIZATION,
      alumniOf: [
        {
          "@type": "CollegeOrUniversity",
          name: "IPI Akademija",
          url: "https://ipi-akademija.ba",
        },
        { "@type": "EducationalOrganization", name: "IT Gimnazija" },
      ],
      hasCredential: {
        "@type": "EducationalOccupationalCredential",
        credentialCategory: "degree",
        educationalLevel: "Bachelor",
        name: isBS ? "Bachelor tržišnih komunikacija" : "Bachelor of Marketing Communications",
        dateCreated: "2026-12-28",
        recognizedBy: { "@type": "CollegeOrUniversity", name: "IPI Akademija", url: "https://ipi-akademija.ba" },
      },
      knowsLanguage: [
        { "@type": "Language", name: "Bosnian", alternateName: "bs" },
        { "@type": "Language", name: "English", alternateName: "en" },
      ],
      knowsAbout: KNOWS_ABOUT,
      sameAs: SAME_AS,
    },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: isBS ? "Početna" : "Home",
        item: `${SITE}/${locale}`,
      },
      { "@type": "ListItem", position: 2, name: t("breadcrumb"), item: url },
    ],
  };

  const results = [t("result1"), t("result2"), t("result3"), t("result4")];

  const facts = [
    { label: t("factRoleLabel"), value: t("factRoleValue") },
    { label: t("factLocationLabel"), value: t("factLocationValue") },
    { label: t("factSinceLabel"), value: t("factSinceValue") },
    { label: t("factCompanyLabel"), value: t("factCompanyValue") },
    { label: t("factFocusLabel"), value: t("factFocusValue") },
    { label: t("factLanguagesLabel"), value: t("factLanguagesValue") },
  ];

  const expertise = [
    "Technical SEO",
    "Content Strategy",
    "Keyword Research",
    "Link Building",
    "Local SEO",
    "Next.js",
    "React",
    "WordPress",
  ];

  // Direct channels. Profile hrefs come straight from PROFILES so the visible links
  // never drift from the schema sameAs list.
  const channels = [
    { label: "Email", href: `mailto:${EMAIL}`, text: EMAIL, external: false },
    ...[
      { label: "LinkedIn", href: PROFILES.linkedin },
      { label: "GitHub", href: PROFILES.github },
      { label: "YouTube", href: PROFILES.youtube },
      { label: "Instagram", href: PROFILES.instagram },
      { label: "Facebook", href: PROFILES.facebook },
    ].map((p) => ({
      ...p,
      text: decodeURIComponent(p.href).replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""),
      external: true,
    })),
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profileSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* HERO (Stage): the lead paragraph is the snippet target for "ko je faris zenunovic" */}
      <section className="hero omeni-hero" aria-labelledby="omeni-heading">
        <div className="container">
          <nav aria-label="Breadcrumb" className="omeni-crumbs">
            <ol className="label" role="list">
              <li>
                <Link href={`/${locale}`} className="link">
                  {isBS ? "Početna" : "Home"}
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page">{t("breadcrumb")}</li>
            </ol>
          </nav>

          <div className="grid-12 omeni-hero__grid">
            <div className="hero__text omeni-hero__text">
              <h1 id="omeni-heading">{t("h1")}</h1>
              <p className="lead hero__lead">{t("lead")}</p>
              <div className="hero__actions">
                <Link href={`/${locale}#contact`} className="btn btn--primary">
                  {t("contactCta")}
                </Link>
                <Link href={`/${locale}#projects`} className="btn btn--secondary">
                  {t("projectsCta")}
                </Link>
              </div>
            </div>

            <figure className="plate omeni-hero__portrait">
              <div data-slot="portrait" data-alt="Portrait of Faris Zenunović" style={{ aspectRatio: "4 / 5" }}>
                <Image
                  src="/images/faris-about-me.jpg"
                  alt={t("photoAlt")}
                  width={1024}
                  height={1265}
                  sizes="(min-width: 90rem) 432px, (min-width: 60rem) 30vw, 24rem"
                  priority
                  fetchPriority="high"
                />
              </div>
              <figcaption>
                Faris Zenunović, {t("factRoleValue")}. {t("factLocationValue")}
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Every section below shares one axis: the head in columns 1 to 4 under a hairline,
          the body from column 6. One seam between them all. */}

      {/* QUICK FACTS (Facts sheet) */}
      <section className="section section--flush-top" aria-labelledby="facts-heading">
        <div className="container">
          <div className="grid-12 omeni-split">
            <h2 id="facts-heading">{t("quickFactsLabel")}</h2>
            <dl className="facts omeni-split__body">
              {facts.map((f) => (
                <div key={f.label}>
                  <dt className="label">{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* BACKGROUND (Split) */}
      <section className="section section--flush-top" aria-labelledby="bg-heading">
        <div className="container">
          <div className="grid-12 omeni-split">
            <h2 id="bg-heading">{t("bgHeading")}</h2>
            <div className="omeni-split__body omeni-prose">
              <p>{t("bgP1")}</p>
              <p>{t("bgP2")}</p>
              <p>{t("bgP3")}</p>
            </div>
          </div>
        </div>
      </section>

      {/* RESULTS (four outcomes, each in its own card) */}
      <section className="section section--flush-top" aria-labelledby="res-heading">
        <div className="container">
          <div className="grid-12 omeni-split omeni-split--head">
            <h2 id="res-heading">{t("resultsHeading")}</h2>
            <p className="lead omeni-split__body">{t("resultsIntro")}</p>
          </div>
          <ul className="grid-12 results omeni-results" role="list">
            {results.map((r) => (
              <li key={r} className="result">
                <p>{r}</p>
              </li>
            ))}
          </ul>
          <p className="omeni-more">
            <Link href={`/${locale}#projects`} className="link">
              {isBS ? "Pogledaj sve projekte" : "See all projects"}
            </Link>
          </p>
        </div>
      </section>

      {/* EXPERTISE (Names set in type) */}
      <section className="section section--flush-top" aria-labelledby="exp-heading">
        <div className="container">
          <div className="grid-12 omeni-split">
            <h2 id="exp-heading">{t("expertiseHeading")}</h2>
            <ul className="names omeni-split__body omeni-names" role="list">
              {expertise.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* EDUCATION */}
      <section className="section section--flush-top" aria-labelledby="edu-heading">
        <div className="container">
          <div className="grid-12 omeni-split">
            <h2 id="edu-heading">{t("eduHeading")}</h2>
            <ul className="omeni-list omeni-split__body" role="list">
              <li>{t("edu1")}</li>
              <li>{t("edu2")}</li>
            </ul>
          </div>
        </div>
      </section>

      {/* ZT MEDIA (reciprocal entity link) */}
      <section className="section section--flush-top" aria-labelledby="org-heading">
        <div className="container">
          <div className="grid-12 omeni-split">
            <h2 id="org-heading">{t("orgHeading")}</h2>
            <div className="omeni-split__body omeni-prose">
              <p>{t("orgP")}</p>
              <p>
                <a href={ORG_URL} className="link">
                  {t("orgLink")}
                </a>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT (Facts: the direct channels) */}
      <section className="section section--flush-top" aria-labelledby="contact-heading">
        <div className="container">
          <div className="grid-12 omeni-split">
            <div className="omeni-contact__intro">
              <h2 id="contact-heading">{t("contactHeading")}</h2>
              <p className="lead">{t("contactP")}</p>
              <div className="hero__actions">
                <Link href={`/${locale}#contact`} className="btn btn--secondary">
                  {t("contactCta")}
                </Link>
              </div>
            </div>
            <dl className="facts omeni-split__body">
              {channels.map((c) => (
                <div key={c.label}>
                  <dt className="label">{c.label}</dt>
                  <dd>
                    <a
                      href={c.href}
                      className="link"
                      {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    >
                      {c.text}
                    </a>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
    </>
  );
}
