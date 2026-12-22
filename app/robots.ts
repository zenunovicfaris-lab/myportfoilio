import type { MetadataRoute } from "next";

import { SITE } from "../lib/entity";

/**
 * AI search and assistant crawlers, named so the invitation is explicit. A named
 * group replaces "*" for that bot rather than adding to it, so each repeats the rules.
 */
const AI_BOTS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "CCBot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // /_next/ must stay crawlable: it serves the CSS, JS and optimised images
        // Google needs to render the pages.
        disallow: ["/api/"],
      },
      { userAgent: AI_BOTS, allow: "/", disallow: ["/api/"] },
    ],
    sitemap: `${SITE}/sitemap.xml`,
    host: SITE,
  };
}
