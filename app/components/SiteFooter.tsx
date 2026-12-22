"use client";

import { Mail } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { IconType } from "react-icons";
import { FaFacebookF, FaGithub, FaInstagram, FaLinkedinIn, FaYoutube } from "react-icons/fa";

import { EMAIL, PROFILES } from "../../lib/entity";
import LanguageSwitcher from "./LanguageSwitcher";

// Profile hrefs come from PROFILES so the visible links never drift from schema sameAs.
const PROFILE_LINKS: { href: string; label: string; Icon: IconType }[] = [
  { href: PROFILES.linkedin, label: "LinkedIn", Icon: FaLinkedinIn },
  { href: PROFILES.instagram, label: "Instagram", Icon: FaInstagram },
  { href: PROFILES.facebook, label: "Facebook", Icon: FaFacebookF },
  { href: PROFILES.youtube, label: "YouTube", Icon: FaYoutube },
  { href: PROFILES.github, label: "GitHub", Icon: FaGithub },
];

/** Colophon: the year, the profiles as round icons, the page links and the languages. */
export default function SiteFooter() {
  const t = useTranslations("sidebar");
  const tf = useTranslations("footer");
  const locale = useLocale();

  return (
    <footer className="site-footer">
      <div className="container site-footer__bar">
        <p className="site-footer__legal">© {new Date().getFullYear()} Faris Zenunović</p>

        <ul className="icon-row" aria-label={tf("profiles")}>
          <li>
            <a className="icon-btn" href={`mailto:${EMAIL}`} aria-label="Email" title="Email">
              <Mail size={18} strokeWidth={1.75} aria-hidden="true" />
            </a>
          </li>
          {PROFILE_LINKS.map(({ href, label, Icon }) => (
            <li key={label}>
              <a className="icon-btn" href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}>
                <Icon size={17} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>

        <nav className="site-footer__end" aria-label={tf("pages")}>
          <a className="footer-link" href={`/${locale}/usluge`}>
            {t("nav.services")}
          </a>
          <a className="footer-link" href={`/${locale}/o-meni`}>
            {t("nav.about")}
          </a>
          <LanguageSwitcher />
        </nav>
      </div>
    </footer>
  );
}
