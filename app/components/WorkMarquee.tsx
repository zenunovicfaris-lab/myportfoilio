"use client";

import { Pause, Play } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { META_ADS_CLIENTS } from "../../lib/metaAds";
import { PROJECTS } from "../../lib/projects";

type Item = { key: string; src: string; w: number; h: number; label: string; href: string | null; external: boolean };

const SPEED = 42; // px per second at full drift

const REDUCE_QUERY = "(prefers-reduced-motion: reduce)";
const subscribeReduce = (onChange: () => void) => {
  const mq = window.matchMedia(REDUCE_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};
const getReduce = () => window.matchMedia(REDUCE_QUERY).matches;
// The server and the hydration pass render the moving strips; the client then switches if asked.
const getReduceServer = () => false;

/** Client name from "<what> – <client>" titles, the same split the project cards use. */
const clientName = (title: string) => {
  const i = title.lastIndexOf(" – ");
  return i === -1 ? title : title.slice(i + 3);
};

/**
 * A slow, endless strip of the work: client sites interleaved with their Search Console
 * and Ads Manager screens, in two strips drifting opposite ways. A strip eases to a stop
 * under the pointer or keyboard focus and when it leaves the screen; the pause button holds
 * both. Under reduced motion they are still strips you scroll by hand.
 */
export default function WorkMarquee() {
  const t = useTranslations("work");
  const tp = useTranslations("portfolio");
  const tm = useTranslations("metaAds");
  const locale = useLocale();

  const titles = (tp.raw("projects") as { title: string }[]).map((p) => clientName(p.title));
  const items: Item[] = [];
  PROJECTS.forEach((p, i) => {
    const href = p.slug ? `/${locale}/projekti/${p.slug}` : p.link;
    const external = !p.slug && !!p.link;
    items.push({ key: `site-${p.id}`, src: p.image.src, w: p.image.w, h: p.image.h, label: titles[i], href, external });
    if (p.gsc && p.gsc.src !== p.image.src) {
      items.push({ key: `gsc-${p.id}`, src: p.gsc.src, w: p.gsc.w, h: p.gsc.h, label: `${titles[i]}, Search Console`, href, external });
    }
    // Slot the Meta Ads screens in after the second and fourth project.
    const ad = META_ADS_CLIENTS.filter((c) => c.shot)[i === 1 ? 0 : i === 3 ? 1 : -1];
    if (ad?.shot) {
      items.push({ key: `ads-${ad.id}`, src: ad.shot.src, w: ad.shot.w, h: ad.shot.h, label: `${ad.name}, ${tm("heading")}`, href: `/${locale}#ads`, external: false });
    }
  });

  const [held, setHeld] = useState(false);
  const still = useSyncExternalStore(subscribeReduce, getReduce, getReduceServer);

  // Two strips: every other item each, the second drifting the other way.
  const rows = [items.filter((_, i) => i % 2 === 0), items.filter((_, i) => i % 2 === 1)];

  return (
    <section className="section" aria-labelledby="work-heading">
      <div className="container work-head">
        <h2 id="work-heading">{t("heading")}</h2>
        <div className="work-head__actions">
          {!still && (
            <button type="button" className="link link--quiet work-toggle" onClick={() => setHeld((h) => !h)} aria-pressed={held}>
              {held ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
              {held ? t("play") : t("pause")}
            </button>
          )}
          <a href={`/${locale}#projects`} className="link link--quiet">
            {t("seeAll")}
          </a>
        </div>
      </div>

      <div className="work-rows" role="region" aria-label={t("heading")}>
        {rows.map((row, i) => (
          <MarqueeRow key={i} items={row} dir={i === 0 ? -1 : 1} held={held} still={still} />
        ))}
      </div>
    </section>
  );
}

function MarqueeRow({ items, dir, held, still }: { items: Item[]; dir: -1 | 1; held: boolean; still: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const heldRef = useRef(held);
  const wakeRef = useRef<() => void>(() => {});

  useEffect(() => {
    heldRef.current = held;
    wakeRef.current();
  }, [held]);

  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    if (!root || !track || still) return;

    // One full set is half the track plus half a gap (the gap that joins the two sets).
    const measure = () => (track.scrollWidth + (parseFloat(getComputedStyle(track).columnGap) || 0)) / 2;
    let half = measure();
    // A row drifting right starts one set to the left, so it never shows an empty edge.
    let x = dir === 1 ? -half : 0;
    let v = SPEED;
    let last = 0;
    let raf = 0;
    let visible = false;
    let hover = false;
    let focus = false;

    const frame = (now: number) => {
      const dt = last ? Math.min(64, now - last) : 16;
      last = now;
      const target = hover || focus || heldRef.current || !visible ? 0 : SPEED;
      // Ease the speed toward its target: a soft stop and a soft start, never a jolt.
      v += (target - v) * (1 - Math.exp(-dt / 260));
      x += (dir * v * dt) / 1000;
      if (half > 0) {
        if (x <= -half) x += half;
        else if (x > 0) x -= half;
      }
      track.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
      if (!visible && v < 0.2) {
        raf = 0;
        last = 0;
        return;
      }
      raf = requestAnimationFrame(frame);
    };
    const run = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    wakeRef.current = run;

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) run();
    });
    io.observe(root);
    const ro = new ResizeObserver(() => {
      const next = measure();
      if (dir === 1 && next !== half) x = Math.max(-next, Math.min(0, x - (next - half)));
      half = next;
    });
    ro.observe(track);

    const enter = () => ((hover = true), run());
    const leave = () => ((hover = false), run());
    // The strip clips rather than scrolls, so the browser cannot bring a focused item
    // into view: shift the strip until the item sits inside the row, then hold it.
    const fin = (e: FocusEvent) => {
      focus = true;
      const el = e.target as HTMLElement;
      if (el !== root && track.contains(el)) {
        // Stop dead rather than ease: any drift left over could carry the strip past a
        // wrap point and swap the focused item for its hidden copy.
        v = 0;
        const box = root.getBoundingClientRect();
        const item = el.getBoundingClientRect();
        const pad = 24;
        let shift = 0;
        if (item.left < box.left + pad) shift = box.left + pad - item.left;
        else if (item.right > box.right - pad) shift = box.right - pad - item.right;
        if (shift) {
          // Clamped, not wrapped: a wrap would swap the item for its hidden copy.
          x = Math.min(0, Math.max(-half + 1, x + shift));
          track.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
        }
      }
      run();
    };
    const fout = (e: FocusEvent) => {
      if (!root.contains(e.relatedTarget as Node)) focus = false;
      run();
    };
    root.addEventListener("pointerenter", enter);
    root.addEventListener("pointerleave", leave);
    root.addEventListener("focusin", fin);
    root.addEventListener("focusout", fout);
    track.style.transform = `translate3d(${x}px, 0, 0)`;
    run();
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      root.removeEventListener("pointerenter", enter);
      root.removeEventListener("pointerleave", leave);
      root.removeEventListener("focusin", fin);
      root.removeEventListener("focusout", fout);
    };
  }, [dir, still]);

  const renderSet = (copy: boolean) =>
    items.map((it) => {
      const body = (
        <>
          <Image src={it.src} alt={copy ? "" : it.label} width={it.w} height={it.h} sizes={`(min-width: 60rem) ${Math.round((300 * it.w) / it.h)}px, ${Math.round((200 * it.w) / it.h)}px`} draggable={false} />
          <span className="work-item__label">{it.label}</span>
        </>
      );
      const style = { aspectRatio: `${it.w} / ${it.h}` };
      const key = `${copy ? "b" : "a"}-${it.key}`;
      if (!it.href)
        return (
          <div key={key} className="work-item" style={style}>
            {body}
          </div>
        );
      return it.external ? (
        <a key={key} className="work-item" style={style} href={it.href} target="_blank" rel="noopener noreferrer" tabIndex={copy ? -1 : undefined}>
          {body}
        </a>
      ) : (
        <Link key={key} className="work-item" style={style} href={it.href} tabIndex={copy ? -1 : undefined}>
          {body}
        </Link>
      );
    });

  return (
    <div ref={rootRef} className={`work-marquee${still ? " is-still" : ""}`}>
      <div ref={trackRef} className="work-track">
        {renderSet(false)}
        {/* The second copy closes the loop; it is hidden from assistive tech and the tab order. */}
        {!still && (
          <div className="work-track__copy" aria-hidden="true">
            {renderSet(true)}
          </div>
        )}
      </div>
    </div>
  );
}
