import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { hasLocale } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import "../globals.css";

import { routing, type Locale } from "../../i18n/routing";
import {
  SITE,
  PERSON_ID,
  PERSON_URL,
  ORGANIZATION,
  SAME_AS,
  KNOWS_ABOUT,
  EMAIL,
  TELEPHONE,
  IMAGE_WIDE,
  IMAGE_PORTRAIT,
  imageObject,
} from "../../lib/entity";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import ClickSoundProvider from "../components/ClickSoundProvider";

// Inter with its optical-size axis: heads pick up the display cut on their own,
// body text the text cut. latin-ext carries č, ć, đ, š and ž.
const inter = Inter({
  subsets: ["latin", "latin-ext"],
  axes: ["opsz"],
  variable: "--font-inter",
  display: "swap",
});

// Pre-generate /en and /bs at build time
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });

  const ogLocale = locale === "bs" ? "bs_BA" : "en_US";
  const url = `${SITE}/${locale}`;

  return {
    metadataBase: new URL(SITE),
    title: {
      default: t("title"),
      template: "%s | Faris Zenunović",
    },
    description: t("description"),
    keywords:
      locale === "bs"
        ? ["seo usluge", "seo optimizacija", "seo za sajt", "seo specijalist", "tehnički seo", "optimizacija sajta", "Faris Zenunović", "meta ads", "facebook oglasi", "instagram oglasi"]
        : ["SEO specialist", "technical SEO", "content optimization", "organic growth", "multilingual SEO", "freelance SEO", "Faris Zenunović", "remote SEO specialist", "Meta Ads specialist"],
    authors: [{ name: "Faris Zenunović" }],
    creator: "Faris Zenunović",
    icons: {
      icon: "/favicon.ico",
      shortcut: "/favicon.ico",
      apple: "/favicon.ico",
    },
    // canonical and hreflang are set per page (home, o-meni, case studies): declared here they
    // leaked the home URLs into every page, the 404s included.
    openGraph: {
      title: t("ogTitle"),
      description: t("description"),
      images: [
        {
          url: `${SITE}/${locale}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: "Faris Zenunović, SEO and Meta Ads specialist",
        },
      ],
      type: "website",
      locale: ogLocale,
      siteName: "Faris Zenunović",
      url,
    },
    twitter: {
      card: "summary_large_image",
      title: t("ogTitle"),
      description: t("description"),
      images: [`${SITE}/${locale}/opengraph-image`],
    },
    // robots is set per page as well (INDEXABLE), so a 404 carries only its noindex.
  };
}

function buildJsonLd(locale: Locale) {
  const isBS = locale === "bs";
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": PERSON_ID,
    name: "Faris Zenunović",
    alternateName: ["Faris Zenunovic", "Zenunović Faris"],
    url: PERSON_URL,
    // Points Google at /o-meni as the authoritative page describing this person.
    mainEntityOfPage: `${SITE}/${locale}/o-meni`,
    // Wide image first — it is the one eligible for Discover and large previews.
    image: [
      imageObject(IMAGE_WIDE, "Faris Zenunović, SEO Specialist"),
      imageObject(IMAGE_PORTRAIT, "Faris Zenunović, SEO Specialist"),
    ],
    jobTitle: "SEO Specialist",
    description: isBS
      ? "Freelance SEO i Meta Ads specijalista za klijente širom svijeta. Tehnički SEO, optimizacija sadržaja i organski rast."
      : "Freelance SEO and Meta Ads specialist working with clients worldwide. Technical SEO, content optimization and multilingual organic growth.",
    email: EMAIL,
    telephone: TELEPHONE,
    sameAs: SAME_AS,
    knowsAbout: KNOWS_ABOUT,
    worksFor: ORGANIZATION,
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  // Any other first segment (a stray /foo.php, an unknown locale) is a 404, not the home page.
  if (!hasLocale(routing.locales, locale)) notFound();

  // Enable static rendering for this locale
  setRequestLocale(locale);

  // Load messages for NextIntlClientProvider
  const messages = await getMessages();

  const jsonLd = buildJsonLd(locale as Locale);

  return (
    <html lang={locale} className={inter.variable} suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="apple-touch-icon" href="/favicon.ico" />
        {/* Plain <script>, not next/script — next/script injects client-side, which
            left this JSON-LD out of the server-rendered HTML entirely. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {/* Motion states (the rail's focus, rows lighting up) apply only once script runs,
            so the page is complete without it. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        {/* Tailwind strips comments from the built CSS; this keeps the Hallmark stamp's
            page fields readable for its render checks. */}
        <style>{`/* Hallmark · shape: Feature Stack led by a project rail · genre: modern-minimal · theme: custom (by reference) · redesign: full · hero: Banner · nav: edge-aligned · footer: colophon · posture: restrained · job: hire */`}</style>
      </head>
      <body suppressHydrationWarning>
        <NextIntlClientProvider messages={messages}>
          <SiteHeader />
          {/* Server-rendered, so every page's content is in the initial HTML for crawlers */}
          <main id="main">{children}</main>
          <SiteFooter />
          <ClickSoundProvider />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
