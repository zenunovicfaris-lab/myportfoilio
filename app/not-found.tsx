import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";

import "./globals.css";

// Reached only when a request falls outside app/[locale] (the root layout is a
// passthrough), so this page brings its own <html> and <body>. No locale is known
// here: the copy is in English, the default locale, with a way to the Bosnian site.
const inter = Inter({
  subsets: ["latin", "latin-ext"],
  axes: ["opsz"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Page not found | Faris Zenunović",
  robots: { index: false, follow: true },
};

export default function RootNotFound() {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <header className="site-header">
          <div className="container site-header__bar">
            <Link href="/en" className="wordmark">
              Faris Zenunović
            </Link>
            <nav className="site-nav" aria-label="Language">
              <Link href="/bs" className="nav-link" hrefLang="bs" lang="bs">
                Bosanski
              </Link>
            </nav>
          </div>
        </header>
        <main id="main">
          <section className="hero" aria-labelledby="notfound-heading" style={{ paddingBlock: "var(--space-3xl) var(--section-gap)" }}>
            <div className="container">
              <h1 id="notfound-heading" className="hero__name">
                <span>404</span>
                <span className="hero__role">Page not found</span>
              </h1>
              <div className="grid-12 hero__foot">
                <div className="hero__text">
                  <p className="lead hero__lead">This address does not exist, or the page has moved.</p>
                  <div className="hero__actions">
                    <Link href="/en" className="btn btn--primary">
                      Back to home
                    </Link>
                    <Link href="/en#projects" className="btn btn--secondary">
                      See projects
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>
      </body>
    </html>
  );
}
