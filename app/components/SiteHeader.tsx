"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useId, useRef, useState } from "react";

import LanguageSwitcher from "./LanguageSwitcher";

type NavItem = { href: string; label: string; key: string };

/**
 * At the top of the page the name sits at the left edge and plain text links at the
 * right, ending in "More". Once the page scrolls the links fold into a round two-line
 * button fixed at the top right. "More" and the button open the same rounded,
 * translucent panel (every page plus the languages). On a phone the button is always
 * there. Links are plain anchors in the server HTML for crawlers.
 */
export default function SiteHeader() {
  const t = useTranslations("sidebar");
  const locale = useLocale();
  const pathname = usePathname();
  const panelId = useId();

  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const dockRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Absolute, locale-prefixed hrefs so the links work from every page.
  const services: NavItem = { key: "services", href: `/${locale}/usluge`, label: t("nav.services") };
  const projects: NavItem = { key: "projects", href: `/${locale}#projects`, label: t("nav.projects") };
  const ads: NavItem = { key: "ads", href: `/${locale}#ads`, label: t("nav.ads") };
  const resume: NavItem = { key: "resume", href: `/${locale}#resume`, label: t("nav.resume") };
  // Full page, not an anchor: /o-meni is the entity home for the Person node.
  const about: NavItem = { key: "about", href: `/${locale}/o-meni`, label: t("nav.about") };
  const contact: NavItem = { key: "contact", href: `/${locale}#contact`, label: t("nav.contact") };

  // The open row keeps five links; Meta Ads lives in its service page and the panel.
  const items: NavItem[] = [services, projects, resume, about, contact];
  const panelItems: NavItem[] = [
    { key: "home", href: `/${locale}`, label: t("homeLink") },
    services,
    projects,
    ads,
    resume,
    about,
    contact,
  ];

  const isHome = pathname === `/${locale}`;
  const current = (item: NavItem) =>
    (item.key === "home" && isHome) ||
    (item.key === "about" && pathname.endsWith("/o-meni")) ||
    (item.key === "services" && pathname.includes("/usluge")) ||
    (item.key === "projects" && pathname.includes("/projekti/"))
      ? "page"
      : undefined;

  // The row of links folds once the bar has scrolled away.
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      setScrolled(window.scrollY > 72);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const close = useCallback((focusToggle = false) => {
    setOpen(false);
    if (focusToggle) toggleRef.current?.focus();
  }, []);

  // Escape, a press outside the panel, or scrolling back to the top closes it.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close(true);
    };
    const onDown = (e: PointerEvent) => {
      const target = e.target as Element;
      // "More" toggles the panel itself; a press on it must not also count as outside.
      if (target.closest?.(".nav-more")) return;
      if (!dockRef.current?.contains(target)) close();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    // Move focus into the panel for keyboard users.
    const first = dockRef.current?.querySelector<HTMLAnchorElement>(".dock__panel a");
    first?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open, close]);

  return (
    <header className="site-header">
      <a className="skip" href="#main">
        {t("skip")}
      </a>
      <div className="site-header__bar">
        <Link href={`/${locale}`} className="wordmark" aria-label={t("home")}>
          Faris Zenunović
        </Link>

        <nav className={`site-nav${scrolled ? " is-folded" : ""}`} aria-label={t("menu")}>
          <ul className="site-nav__links">
            {items.map((item) => (
              <li key={item.key}>
                <a href={item.href} className="nav-link" aria-current={current(item)}>
                  {item.label}
                </a>
              </li>
            ))}
            <li>
              {/* "More" opens the same panel the folded button opens: every page, the languages. */}
              <button
                type="button"
                className="nav-link nav-more"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpen((o) => !o)}
              >
                {t("more")}
              </button>
            </li>
          </ul>
        </nav>
      </div>

      {/* The folded menu: fixed top right, shown once scrolled (always on a phone). */}
      <div ref={dockRef} className={`dock${scrolled ? " is-shown" : ""}${open ? " is-open" : ""}`}>
        <div className="dock__inner">
          <div className="dock__anchor">
            <button
              ref={toggleRef}
              type="button"
              className="dock__toggle"
              aria-expanded={open}
              aria-controls={panelId}
              aria-label={open ? t("menuClose") : t("menuOpen")}
              onClick={() => setOpen((o) => !o)}
            >
              <span className="dock__line dock__line--top" aria-hidden="true" />
              <span className="dock__line dock__line--bottom" aria-hidden="true" />
            </button>

            <nav id={panelId} className="dock__panel" aria-label={t("menu")} inert={!open}>
              <ul>
                {panelItems.map((item) => (
                  <li key={item.key}>
                    <a href={item.href} className="dock__link" aria-current={current(item)} onClick={() => close()}>
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
              <div className="dock__lang">
                <LanguageSwitcher />
              </div>
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
}
