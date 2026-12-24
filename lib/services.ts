/**
 * Non-translatable service data. The copy lives under `services.items.<slug>` in the
 * message files; every service page shows proof that already exists on the site
 * (case studies or the Meta Ads campaigns), never new claims.
 */
export const SERVICE_SLUGS = ["seo", "web-development", "meta-ads"] as const;
export type ServiceSlug = (typeof SERVICE_SLUGS)[number];

export function isServiceSlug(slug: string): slug is ServiceSlug {
  return (SERVICE_SLUGS as readonly string[]).includes(slug);
}

/** Case studies shown as proof on each service page, in this order. */
export const SERVICE_CASES: Record<ServiceSlug, string[]> = {
  seo: ["s-line", "soccer365", "fudbal365", "alu-line-systems", "kakolako"],
  "web-development": ["s-line", "alu-line-systems", "soccer365", "fudbal365"],
  "meta-ads": [],
};

/** The Meta Ads campaigns (keys of `metaAds.featured`) shown as proof. */
export const SERVICE_CAMPAIGNS: Record<ServiceSlug, string[]> = {
  seo: [],
  "web-development": [],
  "meta-ads": ["epoxy387", "vorbild", "fimus", "beganovic"],
};

/** The services each case study belongs to, linked from the case study page. */
export function servicesForCase(caseSlug: string): ServiceSlug[] {
  return SERVICE_SLUGS.filter((s) => SERVICE_CASES[s].includes(caseSlug));
}

type QA = { q: string; a: string };

/** Shape of `services.items.<slug>`. */
export type ServiceMsg = {
  name: string;
  title: string;
  short: string;
  metaTitle: string;
  metaDescription: string;
  lead: string;
  forWho: string;
  included: { title: string; text: string }[];
  process: string[];
  faq: QA[];
};

export type FaqMsg = QA[];

/** FAQPage schema built from the same strings the page prints, word for word. */
export function faqSchema(faq: QA[], url: string) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${url}#faq`,
    mainEntity: faq.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
}
