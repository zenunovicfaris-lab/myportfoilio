// Server component: only the sections that hold state ship as client JS.
import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";

import { INDEXABLE, SITE } from "../../lib/entity";

import HomeHero from "../components/HomeHero";
import ProofSection from "../components/ProofSection";
import StatementSection from "../components/StatementSection";
import ServicesSection from "../components/ServicesSection";
import PortfolioSection from "../components/PortfolioSection";
import MetaAdsSection from "../components/MetaAdsSection";
import ExperienceSection from "../components/ExperienceSection";
import ContactSection from "../components/ContactSection";
import ScrollLight from "../components/ScrollLight";
import WorkMarquee from "../components/WorkMarquee";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return {
    alternates: {
      canonical: `${SITE}/${locale}`,
      languages: {
        en: `${SITE}/en`,
        bs: `${SITE}/bs`,
        "x-default": `${SITE}/en`,
      },
    },
    robots: INDEXABLE,
  };
}

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      {/* 1. Hero (id="about"): the name and role, one sentence, the two actions */}
      <HomeHero />
      {/* 2. Projects as a rail of picture cards (id="projects") */}
      <PortfolioSection />
      {/* 3. The portrait beside what Faris does, and the platforms he has worked with */}
      <StatementSection />
      {/* 3b. The three services, each linking to its page (id="services") */}
      <ServicesSection />
      {/* 4. The S-Line and kakolako.org Search Console screens */}
      <ProofSection />
      {/* 5. Meta Ads campaigns and clients (id="ads") */}
      <MetaAdsSection />
      {/* 6. Experience (id="resume") and education (id="education") */}
      <ExperienceSection />
      {/* 7. The work as a slow, endless strip */}
      <WorkMarquee />
      {/* 8. Contact and the free audit form (id="contact") */}
      <ContactSection />
      <ScrollLight />
    </>
  );
}
