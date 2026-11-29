"use client";

import { Pencil, RotateCcw } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

type Props = {
  portraitAlt: string;
  underAlt: string;
  hint: string;
  active: string;
  reset: string;
};

type Dab = { x: number; y: number; r: number }; // normalised to the canvas width

/**
 * The portrait is painted onto a canvas laid over a second photograph. Pressing on it
 * turns the pointer into a pen: every stroke erases the portrait with a soft brush and
 * shows Faris at his desk underneath. Past ~60% cleared, the rest dissolves on its own.
 *
 * - Without script the plain portrait <img> shows, as before.
 * - Strokes are stored normalised and replayed on resize, so nothing is lost.
 * - Keyboard: the button reveals the photo underneath at once (there is nothing to drag).
 */
export default function PortraitReveal({ portraitAlt, underAlt, hint, active, reset }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overRef = useRef<HTMLImageElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);

  const [ready, setReady] = useState(false);
  const [drawing, setDrawing] = useState(false); // pen mode on
  const [touched, setTouched] = useState(false); // something has been erased
  const [revealed, setRevealed] = useState(false); // the portrait is fully gone

  // Mutable drawing state lives in a ref so pointer moves never re-render React.
  const st = useRef({
    strokes: [] as Dab[][],
    queue: [] as Dab[],
    last: null as Dab | null,
    raf: 0,
    sprite: null as HTMLCanvasElement | null,
    dpr: 1,
    reduce: false,
    // The portrait in real pixels. With srcset, img.naturalWidth is reported in CSS
    // pixels for the chosen density, which would crop the wrong part of the photo.
    bitmap: null as ImageBitmap | null,
  });

  const brushRadius = () => {
    const c = canvasRef.current;
    return c ? Math.max(14, c.width * 0.07) : 20; // canvas pixels
  };

  // One soft round dab, drawn once and stamped along every stroke.
  const makeSprite = (r: number) => {
    const s = document.createElement("canvas");
    const size = Math.ceil(r * 2 + 4);
    s.width = s.height = size;
    const ctx = s.getContext("2d")!;
    ctx.filter = `blur(${Math.max(1, r * 0.22)}px)`;
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--color-ink").trim() || "currentColor";
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, r * 0.78, 0, Math.PI * 2);
    ctx.fill();
    return s;
  };

  // Portrait, cover-fitted and anchored to the top, exactly like object-position: top.
  const paintPortrait = useCallback(() => {
    const c = canvasRef.current;
    const bmp = st.current.bitmap;
    if (!c || !bmp) return;
    const ctx = c.getContext("2d")!;
    ctx.globalCompositeOperation = "source-over";
    ctx.imageSmoothingQuality = "high";
    ctx.clearRect(0, 0, c.width, c.height);
    // object-fit: cover; object-position: 50% 0 (centred across, anchored to the top)
    const scale = Math.max(c.width / bmp.width, c.height / bmp.height);
    const sw = c.width / scale;
    const sh = c.height / scale;
    const sx = (bmp.width - sw) / 2;
    ctx.drawImage(bmp, sx, 0, sw, sh, 0, 0, c.width, c.height);
  }, []);

  const stamp = (ctx: CanvasRenderingContext2D, d: Dab, w: number) => {
    const s = st.current.sprite!;
    const x = d.x * w;
    const y = d.y * w;
    ctx.drawImage(s, x - s.width / 2, y - s.height / 2);
  };

  // Fill the gap between two samples with dabs a fifth of the radius apart.
  const segment = (a: Dab, b: Dab, out: Dab[]) => {
    const c = canvasRef.current!;
    const r = brushRadius();
    const dx = (b.x - a.x) * c.width;
    const dy = (b.y - a.y) * c.width;
    const dist = Math.hypot(dx, dy);
    const steps = Math.max(1, Math.ceil(dist / (r * 0.2)));
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, r: b.r });
    }
  };

  const flush = useCallback(() => {
    const s = st.current;
    s.raf = 0;
    const c = canvasRef.current;
    if (!c || !s.queue.length) return;
    const ctx = c.getContext("2d")!;
    ctx.globalCompositeOperation = "destination-out";
    for (const d of s.queue) stamp(ctx, d, c.width);
    s.queue.length = 0;
  }, []);

  // Size the canvas to its box (capped at 2x), then repaint and replay every stroke.
  const layout = useCallback(() => {
    const root = rootRef.current;
    const c = canvasRef.current;
    if (!root || !c) return;
    const s = st.current;
    s.dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(root.clientWidth * s.dpr);
    const h = Math.round(root.clientHeight * s.dpr);
    if (!w || !h) return;
    c.width = w;
    c.height = h;
    s.sprite = makeSprite(brushRadius());
    rootRef.current?.style.setProperty("--brush", `${(brushRadius() * 2 * 0.78) / s.dpr}px`);
    paintPortrait();
    const ctx = c.getContext("2d")!;
    ctx.globalCompositeOperation = "destination-out";
    for (const stroke of s.strokes) for (const d of stroke) stamp(ctx, d, c.width);
  }, [paintPortrait]);

  useEffect(() => {
    // st.current is one stable object; hold it so the cleanup reads the same one.
    const s = st.current;
    s.reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const img = overRef.current;
    if (!img) return;
    let alive = true;
    const start = async () => {
      try {
        await img.decode();
        const bmp = await createImageBitmap(img);
        if (!alive) return bmp.close();
        s.bitmap?.close();
        s.bitmap = bmp;
        layout();
        setReady(true);
      } catch {
        // Leave the plain portrait <img> showing; the feature simply stays off.
      }
    };
    if (img.complete && img.naturalWidth) start();
    else img.addEventListener("load", start, { once: true });
    const ro = new ResizeObserver(() => {
      if (s.bitmap) layout();
    });
    if (rootRef.current) ro.observe(rootRef.current);
    return () => {
      alive = false;
      ro.disconnect();
      img.removeEventListener("load", start);
      cancelAnimationFrame(s.raf);
    };
  }, [layout]);

  // How much of the portrait is gone, sampled on a 48 x 64 copy.
  const clearedShare = () => {
    const c = canvasRef.current;
    if (!c) return 0;
    const probe = document.createElement("canvas");
    probe.width = 48;
    probe.height = 64;
    const p = probe.getContext("2d", { willReadFrequently: true })!;
    p.drawImage(c, 0, 0, 48, 64);
    const data = p.getImageData(0, 0, 48, 64).data;
    let clear = 0;
    for (let i = 3; i < data.length; i += 4) if (data[i] < 60) clear++;
    return clear / (48 * 64);
  };

  const toPoint = (e: PointerEvent | React.PointerEvent, pressure = 0.5): Dab => {
    const c = canvasRef.current!;
    const rect = c.getBoundingClientRect();
    const pen = "pointerType" in e && e.pointerType === "pen";
    return {
      x: (e.clientX - rect.left) / rect.width,
      // Both axes are normalised to the width, so a dab stays round at any size.
      y: (e.clientY - rect.top) / rect.width,
      r: pen ? 0.6 + pressure * 0.8 : 1,
    };
  };

  const moveCursor = (e: React.PointerEvent) => {
    const el = cursorRef.current;
    const root = rootRef.current;
    if (!el || !root) return;
    const rect = root.getBoundingClientRect();
    el.style.transform = `translate3d(${e.clientX - rect.left}px, ${e.clientY - rect.top}px, 0)`;
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!ready || revealed) return;
    if ((e.target as HTMLElement).closest("button")) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.preventDefault();
    setDrawing(true);
    moveCursor(e);
    e.currentTarget.setPointerCapture(e.pointerId);
    const s = st.current;
    const p = toPoint(e, e.pressure);
    s.last = p;
    s.strokes.push([p]);
    s.queue.push(p);
    if (!s.raf) s.raf = requestAnimationFrame(flush);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    moveCursor(e);
    const s = st.current;
    if (!s.last || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const events = typeof e.nativeEvent.getCoalescedEvents === "function" ? e.nativeEvent.getCoalescedEvents() : [e.nativeEvent];
    const stroke = s.strokes[s.strokes.length - 1];
    for (const ev of events.length ? events : [e.nativeEvent]) {
      const p = toPoint(ev, ev.pressure);
      const added: Dab[] = [];
      segment(s.last, p, added);
      s.queue.push(...added);
      stroke.push(...added);
      s.last = p;
    }
    if (!s.raf) s.raf = requestAnimationFrame(flush);
  };

  const finishIfMostlyClear = () => {
    if (clearedShare() > 0.6) setRevealed(true);
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = st.current;
    if (!s.last) return;
    s.last = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    flush();
    setTouched(true);
    finishIfMostlyClear();
  };

  const onHintClick = (e: React.MouseEvent) => {
    // A keyboard press has nothing to drag with: show the photo underneath at once.
    if (e.detail === 0) {
      setTouched(true);
      setRevealed(true);
      return;
    }
    setDrawing(true);
  };

  const onReset = () => {
    const s = st.current;
    s.strokes = [];
    s.queue.length = 0;
    paintPortrait();
    setRevealed(false);
    setTouched(false);
    setDrawing(false);
  };

  const cls = ["reveal", ready && "is-ready", drawing && "is-drawing", revealed && "is-revealed"].filter(Boolean).join(" ");

  return (
    <div
      ref={rootRef}
      className={cls}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <Image
        className="reveal__under"
        src="/images/faris-zenunovic.jpg"
        alt={underAlt}
        width={1200}
        height={799}
        // A landscape photo cover-fitted into the 3:4 frame is drawn at twice the frame width.
        sizes="(min-width: 90rem) 864px, (min-width: 60rem) 60vw, (min-width: 40rem) 92vw, 140vw"
        draggable={false}
      />
      <Image
        ref={overRef}
        className="reveal__over"
        src="/images/faris-about-me.jpg"
        alt={portraitAlt}
        width={1024}
        height={1265}
        // The frame: 4 of 12 columns (432px at most), 6 under 60rem, 9 under 40rem.
        sizes="(min-width: 90rem) 432px, (min-width: 60rem) 30vw, (min-width: 40rem) 46vw, 70vw"
        draggable={false}
      />
      <canvas ref={canvasRef} className="reveal__canvas" aria-hidden="true" />

      <div ref={cursorRef} className="reveal__cursor" aria-hidden="true">
        <Pencil size={20} strokeWidth={1.75} />
      </div>

      {ready && (
        <div className="reveal__ui">
          {touched || revealed ? (
            <button type="button" className="reveal__btn" onClick={onReset}>
              <RotateCcw size={16} aria-hidden="true" />
              {reset}
            </button>
          ) : (
            <button type="button" className="reveal__btn" onClick={onHintClick} aria-pressed={drawing}>
              <Pencil size={16} aria-hidden="true" />
              {drawing ? active : hint}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
