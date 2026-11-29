"use client";

import Link from "next/link";
import { useLocale } from "next-intl";
import { usePathname } from "next/navigation";

const LOCALES = ["bs", "en"] as const;

const LABELS: Record<(typeof LOCALES)[number], string> = {
  bs: "Bosanski",
  en: "English",
};

// Real links rather than buttons, so crawlers can follow the language versions and
// users can open them in a new tab. Each is a round mark; the current one is filled.
export default function LanguageSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();

  return (
    <div className="lang">
      {LOCALES.map((loc) => (
        <Link
          key={loc}
          href={pathname.replace(new RegExp(`^/${locale}(?=/|$)`), `/${loc}`)}
          hrefLang={loc}
          lang={loc}
          aria-label={LABELS[loc]}
          title={LABELS[loc]}
          aria-current={loc === locale ? "true" : undefined}
          className="lang__btn"
        >
          {loc}
        </Link>
      ))}
    </div>
  );
}
