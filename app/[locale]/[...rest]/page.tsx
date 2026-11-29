import { notFound } from "next/navigation";

// Any localized path no other route claims (/bs/nepostoji, /en/does-not-exist)
// lands here and throws, so the visitor gets app/[locale]/not-found.tsx inside the
// localized layout, with a real 404 status. The next-intl documented pattern.
export default function CatchAllPage() {
  notFound();
}
