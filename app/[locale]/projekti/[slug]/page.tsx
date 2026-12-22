import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";

import { routing } from "../../../../i18n/routing";
import { SITE, PERSON_ID, INDEXABLE } from "../../../../lib/entity";
import { CASE_STUDY_SLUGS, projectBySlug, type CaseStudyMsg } from "../../../../lib/projects";
import { servicesForCase, type ServiceMsg } from "../../../../lib/services";

import "./case-study.css";

type Props = {
  params: Promise<{ locale: string; slug: string }>;
};

export const dynamicParams = false;

/**
 * Titles read "<client>: <kind of work>"; the page sets the client as the head and
 * the kind of work under it, so the colon is not printed. Metadata keeps the full title.
 */
function splitTitle(title: string) {
  const m = title.match(/^(.+?)(?::|\s[-–])\s(.+)$/);
  return m ? { name: m[1], kind: m[2] } : { name: title, kind: "" };
}

/** The kinds and result labels start lower case in the copy; set on their own, they open a sentence. */
function sentence(text: string) {
  return text.charAt(0).toLocaleUpperCase() + text.slice(1);
}

/** A result is a figure only when it carries a number; a sign on its own is not one. */
const isFigure = (r: { value: string }) => /\d/.test(r.value);

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => CASE_STUDY_SLUGS.map((slug) => ({ locale, slug })));
}

async function loadCaseStudy(locale: string, slug: string) {
  const project = projectBySlug(slug);
  if (!project?.slug) return null;
  const t = await getTranslations({ locale, namespace: "caseStudies" });
  const tp = await getTranslations({ locale, namespace: "portfolio" });
  const msg = t.raw(project.slug) as CaseStudyMsg;
  const tags = (tp.raw("projects") as { tags: string[] }[])[project.index].tags;
  return { project, msg, tags };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const data = await loadCaseStudy(locale, slug);
  if (!data) return {};
  const url = `${SITE}/${locale}/projekti/${slug}`;

  return {
    title: data.msg.title,
    description: data.msg.metaDescription,
    alternates: {
      canonical: url,
      languages: {
        bs: `${SITE}/bs/projekti/${slug}`,
        en: `${SITE}/en/projekti/${slug}`,
        "x-default": `${SITE}/en/projekti/${slug}`,
      },
    },
    openGraph: {
      title: data.msg.title,
      description: data.msg.metaDescription,
      url,
      siteName: "Faris Zenunović",
      type: "article",
      locale: locale === "bs" ? "bs_BA" : "en_US",
      // The site-wide card: the project screenshots are too short (some ~250px
      // tall) to work as 1200x630 previews.
      images: [{ url: `${SITE}/${locale}/opengraph-image`, width: 1200, height: 630, alt: data.msg.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: data.msg.title,
      description: data.msg.metaDescription,
      images: [`${SITE}/${locale}/opengraph-image`],
    },
    robots: INDEXABLE,
  };
}

export default async function CaseStudyPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const data = await loadCaseStudy(locale, slug);
  if (!data) notFound();
  const { project, msg, tags } = data;

  const t = await getTranslations("caseStudy");
  const tAll = await getTranslations("caseStudies");
  const ts = await getTranslations("services");
  const serviceItems = ts.raw("items") as Record<string, ServiceMsg>;
  const services = servicesForCase(slug).map((s) => ({ slug: s, name: serviceItems[s].name }));
  const url = `${SITE}/${locale}/projekti/${slug}`;

  const others = CASE_STUDY_SLUGS.filter((s) => s !== slug).map((s) => {
    const other = tAll.raw(s) as CaseStudyMsg;
    return {
      slug: s,
      title: other.title,
      ...splitTitle(other.title),
      // The first result that is a number, so the index says what each project reached
      figure: other.results.find(isFigure) ?? null,
    };
  });

  // The author points at the canonical Person node by @id, so every case study
  // is attributed to the same entity as the rest of the site.
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#article`,
    headline: msg.title,
    description: msg.metaDescription,
    url,
    inLanguage: locale === "bs" ? "bs-BA" : "en-US",
    image: `${SITE}${project.image.src}`,
    author: { "@type": "Person", "@id": PERSON_ID, name: "Faris Zenunović" },
    about: msg.client,
    ...(msg.takeaway ? { abstract: msg.takeaway } : {}),
    keywords: tags.join(", "),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: t("breadcrumbHome"), item: `${SITE}/${locale}` },
      { "@type": "ListItem", position: 2, name: t("breadcrumbProjects"), item: `${SITE}/${locale}#projects` },
      { "@type": "ListItem", position: 3, name: msg.title, item: url },
    ],
  };

  // Search Console proof first, then the site itself (skipped when they are the same shot)
  const proofShot = project.gsc ? { ...project.gsc, caption: msg.proofCaption } : null;
  const siteShot =
    msg.siteCaption && project.image.src !== project.gsc?.src
      ? { ...project.image, caption: msg.siteCaption }
      : null;

  const facts = [
    { label: t("clientLabel"), value: msg.client },
    { label: t("roleLabel"), value: msg.role },
    { label: t("periodLabel"), value: msg.period },
  ];

  // kakolako's only result is a growth arrow, not a number: its label is set as a sentence.
  const figures = msg.results.filter(isFigure);
  const statements = msg.results.filter((r) => !isFigure(r));

  const { name, kind } = splitTitle(msg.title);
  const visitRel = ["noopener noreferrer", project.nofollow ? "nofollow" : ""].filter(Boolean).join(" ");

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <article>
        {/* 1. Banner: the client as the head, the kind of work under it, the summary and the facts */}
        <header className="cs-hero">
          <div className="container">
            <nav aria-label="Breadcrumb" className="cs-crumbs">
              <ol role="list">
                <li>
                  <Link href={`/${locale}`} className="link link--quiet">
                    {t("breadcrumbHome")}
                  </Link>
                </li>
                <li aria-hidden="true" className="cs-crumbs__sep">
                  /
                </li>
                <li>
                  <Link href={`/${locale}#projects`} className="link link--quiet">
                    {t("breadcrumbProjects")}
                  </Link>
                </li>
                <li aria-hidden="true" className="cs-crumbs__sep">
                  /
                </li>
                <li aria-current="page">{msg.client}</li>
              </ol>
            </nav>

            <h1 className="cs-hero__title">
              <span>{name}</span>
              {kind && <span className="cs-hero__kind">{sentence(kind)}</span>}
            </h1>

            <div className="grid-12 cs-hero__foot">
              <div className="cs-hero__text">
                <p className="lead">{msg.summary}</p>
                <div className="cs-actions">
                  {project.link && (
                    <a href={project.link} target="_blank" rel={visitRel} className="btn btn--primary">
                      {t("visitSite")}
                    </a>
                  )}
                  <Link href={`/${locale}#projects`} className="btn btn--secondary">
                    {t("breadcrumbProjects")}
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
                {services.length > 0 && (
                  <div>
                    <dt className="label">{ts("serviceLabel")}</dt>
                    <dd>
                      {services.map((s, i) => (
                        <span key={s.slug}>
                          {i > 0 && ", "}
                          <Link href={`/${locale}/usluge/${s.slug}`} className="link">
                            {s.name}
                          </Link>
                        </span>
                      ))}
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          </div>
        </header>

        {/* 2. Results: the Search Console figures, the source under them */}
        <section className="section--s" aria-labelledby="cs-results">
          <div className="container">
            <div className="head">
              <h2 id="cs-results">{t("resultsHeading")}</h2>
            </div>

            {msg.takeaway && <p className="takeaway">{msg.takeaway}</p>}

            {figures.length > 0 && (
              <dl className="figures cs-figures" style={{ "--cs-count": figures.length } as CSSProperties}>
                {figures.map((r) => (
                  <div key={r.label}>
                    <dt className="sr-only">{r.label}</dt>
                    <dd>
                      <span className="figure-value">{r.value}</span>
                      <span className="label">{r.label}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            )}
            {statements.length > 0 && (
              <div className="cs-statement">
                {statements.map((r) => (
                  <p key={r.label}>{sentence(r.label)}</p>
                ))}
              </div>
            )}
            <p className="label cs-note">{msg.resultsNote}</p>
          </div>
        </section>

        {/* 3. Proof: the Search Console screen across the container */}
        {proofShot && (
          <section className="section--s section--flush-top" aria-labelledby="cs-proof">
            <div className="container">
              <div className="head">
                <h2 id="cs-proof">{t("proofHeading")}</h2>
              </div>
              <figure className="plate">
                <div className="plate__frame" data-kind="product">
                  <Image
                    src={proofShot.src}
                    alt={proofShot.caption}
                    width={proofShot.w}
                    height={proofShot.h}
                    quality={90}
                    sizes="(min-width: 1440px) 1360px, 100vw"
                  />
                </div>
                <figcaption>{proofShot.caption}</figcaption>
              </figure>
            </div>
          </section>
        )}

        {/* 4. The work, one numbered row per step, and the tools under it */}
        <section className="section--s" aria-labelledby="cs-work">
          <div className="container grid-12 cs-work">
            <h2 id="cs-work" className="cs-work__head">
              {t("workHeading")}
            </h2>
            <div className="cs-work__body">
              <ol className="rows cs-steps">
                {msg.work.map((w, i) => (
                  <li key={w}>
                    <span className="label mono cs-steps__n" aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <p>{w}</p>
                  </li>
                ))}
              </ol>

              <div className="cs-tools">
                <p className="label">{t("toolsHeading")}</p>
                <ul className="tags" role="list">
                  {tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 5. The site itself, beside its caption */}
        {siteShot && (
          <section className="section--s section--flush-top" aria-label={siteShot.caption}>
            <div className="container">
              <figure className="plate grid-12 cs-site">
                <div className="plate__frame" data-kind="product">
                  <Image
                    src={siteShot.src}
                    alt={siteShot.caption}
                    width={siteShot.w}
                    height={siteShot.h}
                    quality={90}
                    sizes="(min-width: 60rem) 66vw, 100vw"
                  />
                </div>
                <figcaption>
                  <span>{siteShot.caption}</span>
                  {project.link && (
                    <a href={project.link} target="_blank" rel={visitRel} className="link">
                      {t("visitSite")}
                    </a>
                  )}
                </figcaption>
              </figure>
            </div>
          </section>
        )}

        {/* 6. The other case studies as a short index */}
        <section className="section--s" aria-labelledby="cs-more">
          <div className="container">
            <div className="head">
              <h2 id="cs-more">{t("otherProjects")}</h2>
            </div>
            <ul className="cs-more" role="list">
              {others.map((o) => (
                <li key={o.slug}>
                  <Link href={`/${locale}/projekti/${o.slug}`} className="cs-more__link">
                    <span className="cs-more__name">{o.name}</span>
                    {o.kind && <span className="label cs-more__kind">{sentence(o.kind)}</span>}
                    {o.figure && (
                      <span className="label cs-more__figure">
                        {o.figure.value} {o.figure.label}
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 7. The call to the free audit on the home page */}
        <section className="section--l" aria-labelledby="cs-cta">
          <div className="container contact__intro">
            <h2 id="cs-cta">{t("ctaHeading")}</h2>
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
