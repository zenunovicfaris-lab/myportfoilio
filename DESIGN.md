# Design: fariszenunovic.com

The locked system. Every Hallmark run reads this first and pages share it. Change it on purpose; the file is the rule.

## System
- Genre: modern-minimal
- Shape of the first page: a Banner hero (name and role as one two-line head), then the projects as a rail of large rounded picture cards
- Theme: custom, after a reference the owner chose (black page, Inter at one weight, rounded picture cards, grey rows)
- Axes: dark/grotesk/neutral · posture: restrained

## Tokens
`app/tokens.css` is the source of truth (Tailwind 4 `@theme static`, so each is also a utility: `bg-paper`, `bg-paper-2`, `text-ink`, `text-ink-2`, `text-muted`, `border-rule`, `rounded-card`). The roles:
```css
:root {
  --color-paper: oklch(7% 0 0);  --color-paper-2: oklch(21% 0 0);  --color-paper-3: oklch(27% 0 0);
  --color-ink: oklch(98% 0 0);  --color-ink-2: oklch(85% 0 0);  --color-muted: oklch(66% 0 0);  --color-faint: oklch(48% 0 0) (large text only);
  --color-rule: oklch(24% 0 0);  --color-rule-2: oklch(36% 0 0);
  --color-accent / --color-focus: oklch(68% 0.17 255) (focus ring and selection only);
  --font-display / --font-body: Inter (optical sizing auto), weight 400 everywhere;
  --radius-card: 20px;  --radius-image: 16px;  --radius-pill: 999px;  --shadow-card: none;
}
```
The spacing scale (`--space-3xs` 2px to `--space-4xl` 144px), the type roles (`--text-display` 100px, `--text-section`, `--text-title`, `--text-lead`), the easings and durations live in `app/tokens.css`.

## Shared classes (app/globals.css)
- Canvas: `.container` (1440 cap, 40px gutter), `.grid-12`, `.section` / `.section--s` / `.section--l` / `.section--flush-top`, `.rule-top`.
- Head block: `.head` with an `h2` (columns 1 to 7) and a `.lead` (8 to 12, muted); `.head--stack` puts the lead under the head.
- Type: `.label` (14px, muted, sentence case), `.lead`, headings weight 400 with tight tracking.
- Controls: `.btn.btn--primary` (white pill, black text, one a page) and `.btn.btn--secondary` (outlined pill), 48px; `.link` (white, grey underline), `.link--quiet` (grey, no underline).
- Surfaces: `.result` is the one card: `--color-paper-2`, 20px radius, 40px padding, no border, no shadow. Never a card inside a card.
- Pictures: `figure.plate > .plate__frame[data-kind="product"] > img` + `figcaption`, 16px radius; a portrait in `[data-slot]` keeps its natural colour.
- Compositions: `.rail` of `.card` (picture cards with a scrim and a note), `.about` (portrait beside text), `dl.figures` (`.figure-value`), `.table`, `.rows` with `details.disclosure` (`.row__period`, `.row__title`, `.row__state`, `.row__body`), `.facts`, `.tags` (outlined pills, sentence case), the mail-style `.contact__form` with `.field` rows.

## Motion
- Character: calm, on one curve: `--ease-glide` (cubic-bezier(0.32, 0.72, 0, 1)), `--dur-glide` 560ms.
- One settle on arrival: the hero lines rise 12px and fade in (0.6s, staggered under 0.2s); the project rail only lifts (no fade, it holds the LCP picture).
- The project rail: native scroll with snap; a mouse drag follows 1:1 and then glides to the nearest card; the arrows and arrow keys glide the same way.
- The work strips: two rows drifting opposite ways at about 42px/s, easing to a stop under the pointer or focus and off screen; a visible pause button.
- Experience rows brighten continuously with the scroll (ScrollLight); the portrait can be painted away to reveal the desk photo (PortraitReveal).
- The header folds into a round two-line button after 72px of scroll; its panel unfolds from the button with a clip-path over 300ms.
- No Framer Motion. Everything is visible without script; under reduced motion nothing moves and nothing is dimmed.

## Never
- No eyebrow labels, no uppercase or tracked labels, no bold, no middle-dot meta strings, no arrows glued to link text, no status dots, no emoji as icons, no gradients except the scrim under text on a picture, no glows or blurred blobs, no colour or font-family literal outside `app/tokens.css`.

## Exports
`app/tokens.css` in this project.
