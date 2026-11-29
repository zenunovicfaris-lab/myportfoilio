"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef } from "react";

import { PROJECTS, type ProjectStatic } from "../../lib/projects";

type ProjectMsg = { title: string; description: string; tags: string[] };
type Project = ProjectMsg & ProjectStatic;

/**
 * Titles read "<what> – <client>"; the card sets the client as its name and the
 * kind of work as the line under it, so no dash is printed.
 */
function splitTitle(title: string) {
  const i = title.lastIndexOf(" – ");
  return i === -1 ? { name: title, kind: "" } : { name: title.slice(i + 3), kind: title.slice(0, i) };
}

function ProjectCard({ p, first, t }: { p: Project; first: boolean; t: ReturnType<typeof useTranslations> }) {
  const locale = useLocale();
  const { name, kind } = splitTitle(p.title);
  const rel = (extra: boolean) =>
    [extra ? "noopener noreferrer" : "", p.nofollow ? "nofollow" : ""].filter(Boolean).join(" ") || undefined;

  return (
    <li>
      <article className="card" aria-labelledby={`project-${p.id}`}>
        <div className="card__shot" data-kind="product">
          <Image
            src={p.image.src}
            alt={p.title}
            width={p.image.w}
            height={p.image.h}
            sizes="(min-width: 60rem) 1180px, 86vw"
            priority={first}
            fetchPriority={first ? "high" : undefined}
          />
        </div>

        <div className="card__body">
          <div className="card__title">
            <h3 id={`project-${p.id}`}>{name}</h3>
            {kind && <p>{kind}</p>}
            <ul className="tags">
              {p.tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
          </div>

          <div className="card__note">
            <p>{p.description}</p>
            <div className="card__links">
              {p.slug ? (
                // Internal case study first: keeps the visitor on the site and links the
                // portfolio to pages that can rank on their own. External site stays secondary.
                <>
                  <Link href={`/${locale}/projekti/${p.slug}`} className="link">
                    {t("caseStudy")}
                  </Link>
                  {p.link && (
                    <a href={p.link} target="_blank" rel={rel(true)} className="link link--quiet">
                      {t("visitSite")}
                    </a>
                  )}
                </>
              ) : p.link ? (
                <a href={p.link} target={p.newTab ? "_blank" : undefined} rel={rel(p.newTab)} className="link">
                  {t("viewDetails")}
                </a>
              ) : null}
            </div>
          </div>
        </div>
      </article>
    </li>
  );
}

export default function PortfolioSection() {
  const t = useTranslations("portfolio");
  const railRef = useRef<HTMLOListElement>(null);

  // Merge translated strings with static data by index
  const projects: Project[] = (t.raw("projects") as ProjectMsg[]).map((msg, i) => ({
    ...msg,
    ...PROJECTS[i],
  }));

  // The rail is a native horizontal scroller with snap points, so touch and trackpads
  // feel native. A mouse drag follows the pointer 1:1, then the rail glides to the
  // nearest card in the direction of the throw. The arrows and the arrow keys glide
  // the same way, on the same curve, so every move has one feel.
  const glide = useRef<(dir: 1 | -1) => void>(() => {});

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;

    // Snap points: each card's start, measured from the first card, clamped to the end.
    const stops = () => {
      const items = [...rail.children] as HTMLElement[];
      const base = items[0]?.offsetLeft ?? 0;
      const max = rail.scrollWidth - rail.clientWidth;
      return items.map((li) => Math.min(max, Math.max(0, li.offsetLeft - base)));
    };
    const nearestIndex = (x: number) => {
      const s = stops();
      let best = 0;
      s.forEach((v, i) => {
        if (Math.abs(v - x) < Math.abs(s[best] - x)) best = i;
      });
      return best;
    };
    // A close match for cubic-bezier(0.32, 0.72, 0, 1): quick start, long soft landing.
    const ease = (t: number) => 1 - Math.pow(1 - t, 4);

    const stopGlide = () => {
      cancelAnimationFrame(raf);
      rail.classList.remove("is-gliding");
    };
    // Snap stays off for the whole glide (and is switched off before scrollLeft is
    // read): re-enabling it early makes the browser jump back to the old card.
    const glideTo = (x: number, from = rail.scrollLeft) => {
      cancelAnimationFrame(raf);
      rail.classList.add("is-gliding");
      const d = x - from;
      if (reduce || Math.abs(d) < 1) {
        rail.scrollLeft = x;
        rail.classList.remove("is-gliding");
        return;
      }
      const dur = Math.min(760, 420 + Math.abs(d) * 0.18);
      const t0 = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - t0) / dur);
        rail.scrollLeft = from + d * ease(t);
        if (t < 1) raf = requestAnimationFrame(tick);
        else rail.classList.remove("is-gliding");
      };
      raf = requestAnimationFrame(tick);
    };
    glide.current = (dir) => {
      const from = rail.scrollLeft;
      const s = stops();
      const i = Math.min(s.length - 1, Math.max(0, nearestIndex(from) + dir));
      glideTo(s[i], from);
    };

    // Mouse drag with a throw.
    let down = false;
    let moved = false;
    let startX = 0;
    let startLeft = 0;
    let lastX = 0;
    let lastT = 0;
    let velocity = 0; // px per ms, positive when dragging left (content moving left)
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      stopGlide();
      down = true;
      moved = false;
      startX = lastX = e.clientX;
      startLeft = rail.scrollLeft;
      lastT = performance.now();
      velocity = 0;
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (!moved && Math.abs(dx) > 5) {
        moved = true;
        rail.classList.add("is-dragging");
        rail.setPointerCapture(e.pointerId);
      }
      if (!moved) return;
      const now = performance.now();
      const dt = Math.max(1, now - lastT);
      // Smoothed velocity so one jittery sample doesn't decide the throw.
      velocity = 0.8 * ((lastX - e.clientX) / dt) + 0.2 * velocity;
      lastX = e.clientX;
      lastT = now;
      rail.scrollLeft = startLeft - dx;
    };
    const onUp = (e: PointerEvent) => {
      if (!down) return;
      down = false;
      // Where the drag left the rail, taken before any class change can re-snap it.
      const cur = rail.scrollLeft;
      if (moved) rail.classList.add("is-gliding");
      if (rail.hasPointerCapture(e.pointerId)) rail.releasePointerCapture(e.pointerId);
      rail.classList.remove("is-dragging");
      if (!moved) return;
      // Project the throw forward, then land on the nearest card; a deliberate drag of
      // a fifth of a card always moves at least one card in its direction.
      const s = stops();
      const from = nearestIndex(startLeft);
      const projected = cur + velocity * 220;
      let i = nearestIndex(projected);
      const dragged = cur - startLeft;
      const cardW = (rail.firstElementChild as HTMLElement | null)?.offsetWidth ?? 1;
      if (i === from && Math.abs(dragged) > cardW * 0.2) i = from + Math.sign(dragged);
      i = Math.min(s.length - 1, Math.max(0, i));
      glideTo(s[i], cur);
    };
    // A drag must not also follow the link it started on.
    const onClick = (e: MouseEvent) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      }
    };
    const noNativeDrag = (e: DragEvent) => e.preventDefault();
    const onKey = (e: KeyboardEvent) => {
      if (e.target !== rail) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        glide.current(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        glide.current(-1);
      }
    };
    // A wheel or trackpad takes over from a running glide instead of fighting it.
    const onWheel = () => stopGlide();

    rail.addEventListener("pointerdown", onDown);
    rail.addEventListener("pointermove", onMove);
    rail.addEventListener("pointerup", onUp);
    rail.addEventListener("pointercancel", onUp);
    rail.addEventListener("click", onClick, true);
    rail.addEventListener("dragstart", noNativeDrag);
    rail.addEventListener("keydown", onKey);
    rail.addEventListener("wheel", onWheel, { passive: true });
    return () => {
      stopGlide();
      rail.removeEventListener("pointerdown", onDown);
      rail.removeEventListener("pointermove", onMove);
      rail.removeEventListener("pointerup", onUp);
      rail.removeEventListener("pointercancel", onUp);
      rail.removeEventListener("click", onClick, true);
      rail.removeEventListener("dragstart", noNativeDrag);
      rail.removeEventListener("keydown", onKey);
      rail.removeEventListener("wheel", onWheel);
    };
  }, []);

  return (
    <section id="projects" aria-labelledby="projects-heading">
      <h2 id="projects-heading" className="sr-only">
        {t("heading")}
      </h2>
      <ol ref={railRef} className="rail" tabIndex={0} aria-label={t("heading")}>
        {projects.map((p, i) => (
          <ProjectCard key={p.id} p={p} first={i === 0} t={t} />
        ))}
      </ol>

      <div className="container rail-bar">
        <p className="label">
          {t("heading")}, {t("count", { count: projects.length })}
        </p>
        <div className="rail-bar__buttons">
          <button type="button" className="btn btn--secondary" onClick={() => glide.current(-1)} aria-label={t("prev")}>
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <button type="button" className="btn btn--secondary" onClick={() => glide.current(1)} aria-label={t("next")}>
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
