# fariszenunovic.com

Personal site of Faris Zenunović, SEO specialist. Next.js 16 (App Router), React 19 with the React Compiler, Tailwind CSS 4, next-intl.

## Run

```bash
npm install
npm run dev        # http://localhost:3000, webpack (Turbopack crashes on this machine)
npm run dev:turbo  # the same dev server on Turbopack
npm run build      # production build, also type-checks
npm run lint
```

## Structure

| Path | What |
| --- | --- |
| `app/[locale]/layout.tsx` | Shell for every page: fonts, metadata, JSON-LD, `SiteHeader`, `SiteFooter`, click sound |
| `app/[locale]/page.tsx` | Home, a server component that stacks the sections below in order |
| `app/[locale]/o-meni` | About page, the entity home for the Person schema node |
| `app/[locale]/projekti/[slug]` | Case studies, statically generated from `lib/projects.ts` |
| `app/sitemap.ts`, `app/robots.ts` | Sitemap (home, about, case studies, both locales, hreflang) and robots, on the `SITE` host |
| `proxy.ts`, `i18n/` | next-intl locale routing (`/en`, `/bs`) |
| `lib/entity.ts` | Single source of truth for name, profiles, contact details, schema `@id`s |
| `lib/projects.ts` | Portfolio data: images, links, case study slugs |
| `lib/metaAds.ts` | Meta Ads clients, logos and Ads Manager screenshots |
| `messages/{en,bs}.json` | All copy, per language |
| `DESIGN.md` | The design system: rules, roles and shared classes |
| `app/tokens.css` | Design tokens (Tailwind 4 `@theme`): colour, type, spacing, radii, motion |
| `app/globals.css` | Imports Tailwind, `tokens.css` and `base.css`; the shared and section classes |

Components in `app/components/`, in page order:

| Component | What |
| --- | --- |
| `SiteHeader` | Top bar: wordmark, page links, contact action, `LanguageSwitcher`; folds into a menu on small screens |
| `HomeHero` | Name and role, one sentence, the two actions |
| `PortfolioSection` | Projects as a horizontal rail of picture cards (`#projects`) |
| `StatementSection` | What Faris does, beside `PortraitReveal` (a portrait you can draw away to show a second photo) |
| `ProofSection` | The S-Line and kakolako.org Search Console screens |
| `MetaAdsSection` | Meta Ads campaigns and the client table (`#ads`) |
| `ExperienceSection` | Roles as disclosures (`#resume`), closed by `EducationSection` (schooling and languages) |
| `WorkMarquee` | The work as two slow, endless strips; still under reduced motion |
| `ContactSection` | Contact details and the Web3Forms audit form (`#contact`); `ContactSuccess` after a confirmed send |
| `ScrollLight` | Brightens `[data-light]` rows as they scroll into view |
| `SiteFooter` | Profiles, page links, languages |
| `ClickSoundProvider` | Click sound on buttons and links (`src/hooks/useClickSound.js`, `public/click.mp3`) |

## Common edits

- **Add a portfolio project:** add an entry to `PROJECTS` in `lib/projects.ts` and a matching item, at the same index, in `portfolio.projects` in both message files. It shows up in the project rail and in the work strip.
- **Add a case study:** give the project a `slug`, then add `caseStudies.<slug>` to both message files (shape: `CaseStudyMsg` in `lib/projects.ts`). The page, sitemap entry and cross-links are generated from it. Bump `UPDATED.caseStudies` in `app/sitemap.ts`.
- **Add a Meta Ads client:** add it to `META_ADS_CLIENTS` in `lib/metaAds.ts` (logo in `public/images/clients/`, optional screenshot in `public/images/meta-ads/`) and its text under `metaAds` in both message files, keyed by `id`.
- **Change copy:** `messages/en.json` and `messages/bs.json`; keep both in step.
- **Change colours, type or spacing:** the tokens in `app/tokens.css`, following `DESIGN.md`. Section styles live in `app/globals.css`.
- **Change contact details or profiles:** `lib/entity.ts` only. The UI and the JSON-LD both read from it.
- **Don't change** `PERSON_ID` / `ORG_ID` in `lib/entity.ts`: the ZT Media site uses the same strings to merge both sites into one entity.
