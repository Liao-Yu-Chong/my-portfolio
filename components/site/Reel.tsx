'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import type { Project } from '@/lib/site-data';
import { asset } from '@/lib/asset';
import { Schematic } from '@/components/site/Schematic';
import { ProjectDialog } from '@/components/site/ProjectDialog';
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon } from '@/components/ui/Icons';
import './work-motion.css';

const pad = (n: number) => String(n).padStart(2, '0');

type Controls = {
  step: (dir: 1 | -1) => void;
  goTo: (i: number) => void;
  /** The slide in the middle, or the one a control is already heading to. */
  centred: () => number;
  /** -1 or 1 when slide i sits right beside the middle one, else 0. */
  beside: (i: number) => -1 | 0 | 1;
};

/**
 * The reel: a native scroller that snaps a sheet to the middle, so touch,
 * trackpad and keyboard scrolling all just work, and the sheets bend away at
 * the edges with a scroll-driven animation (CSS). It loops without clones:
 * an end slide is parked beside the current one with `order` (see the
 * --current rules in globals.css). Previous/Next and one marker per slide
 * drive it, a polite status reports where it came to rest, and a mouse can
 * drag it. Clicking the middle sheet opens the project; a side sheet comes to
 * the middle first. Without script it is a plain scroller of sheets.
 */
export function Reel({ projects }: { projects: Project[] }) {
  const n = projects.length;
  const trackRef = useRef<HTMLDivElement>(null);
  const controls = useRef<Controls | null>(null);
  const dragged = useRef(false);
  const [current, setCurrent] = useState(0);
  const [status, setStatus] = useState('');
  const [openAt, setOpenAt] = useState<number | null>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const slides = Array.from(track.children) as HTMLElement[];
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const behavior = (): ScrollBehavior => (reduce.matches ? 'auto' : 'smooth');

    // Count the slides for the parking rules where CSS can't.
    if (!CSS.supports('order: sibling-count()')) track.style.setProperty('--children-count', String(slides.length));

    let settled = 0; // the slide the reel last came to rest on (DOM index)
    let pending: number | null = null; // the slide a control is scrolling to
    let requestedAt: number | null = null; // scrollLeft when that scroll was asked for
    let trip = false; // a marker's trip: slides in DOM order until it lands
    let held: 1 | -1 | null = null; // a step to replay once the reel lands
    let shown = 0;
    let parked = 'dom';
    let frame = 0;
    let drag: { id: number; x: number; left: number; moved: boolean } | null = null;

    const centre = () => track.scrollLeft + track.clientWidth / 2;
    const mid = (el: HTMLElement) => el.offsetLeft + el.offsetWidth / 2;
    const nearest = () => {
      let best = 0;
      let gap = Infinity;
      slides.forEach((el, i) => {
        const d = Math.abs(mid(el) - centre());
        if (d < gap) {
          gap = d;
          best = i;
        }
      });
      return best;
    };
    const visual = () => slides.map((_, i) => i).sort((a, b) => slides[a].offsetLeft - slides[b].offsetLeft);
    const show = (i: number) => {
      if (i === shown) return;
      shown = i;
      setCurrent(i);
    };
    const scrollTo = (i: number) => {
      pending = i;
      requestedAt = track.scrollLeft;
      show(i);
      track.scrollBy({ left: mid(slides[i]) - centre(), behavior: behavior() });
    };

    // Which ends a --current value parks, mirroring the two order rules.
    const arrangement = (i: number) =>
      `${Math.min(1, Math.max(0, i - (n - 3)))},${-Math.min(1, Math.max(0, 2 - i))}`;

    /** Change the order with slide `keep` held still on screen: measure it,
        re-order, then scroll by the difference in the same task. */
    const reorder = (apply: () => void, keep: number, lock: boolean) => {
      const before = mid(slides[keep]) - track.scrollLeft;
      track.style.scrollSnapType = 'none';
      if (lock) track.style.overflowX = 'hidden';
      apply();
      const shift = mid(slides[keep]) - track.scrollLeft - before;
      if (shift) track.scrollBy({ left: shift, behavior: 'instant' });
      track.style.scrollSnapType = '';
      // iOS Safari paints the new order for a frame before the scroll lands.
      if (lock) requestAnimationFrame(() => requestAnimationFrame(() => (track.style.overflowX = '')));
    };
    const park = (i: number, lock: boolean) => {
      const next = n < 3 ? 'dom' : arrangement(i);
      if (next === parked) {
        if (next !== 'dom') track.style.setProperty('--current', String(i));
        return;
      }
      reorder(() => track.style.setProperty('--current', String(i)), i, lock);
      parked = next;
    };
    const unpark = (keep: number) => {
      if (parked === 'dom') return;
      reorder(() => track.style.setProperty('--current', 'initial'), keep, false);
      parked = 'dom';
    };

    const step = (dir: 1 | -1) => {
      if (trip) {
        held = dir;
        return;
      }
      const order = visual();
      const from = pending ?? nearest();
      const target = order[order.indexOf(from) + dir];
      if (target === undefined) {
        // The far end isn't parked yet: take the step once the reel lands.
        if (pending !== null) held = dir;
        return;
      }
      scrollTo(target);
    };

    const goTo = (i: number) => {
      if (i === (pending ?? nearest())) return;
      trip = true;
      unpark(nearest());
      scrollTo(i);
    };

    const settle = () => {
      if (drag) return;
      // A settle where a new scroll was just asked for belongs to the last one.
      if (pending !== null && requestedAt !== null && Math.abs(track.scrollLeft - requestedAt) < 1 && nearest() !== pending) return;
      track.classList.remove('is-dragging');
      const i = nearest();
      pending = null;
      requestedAt = null;
      // No overflow lock when a scroll follows at once (a marker's trip just
      // ended, or a held step replays): Safari won't start it on a locked track.
      park(i, !trip && held === null);
      trip = false;
      show(i);
      if (i !== settled) {
        settled = i;
        setStatus(`第 ${i + 1} 個，共 ${n} 個：${projects[i].name}`);
      }
      if (held !== null) {
        const dir = held;
        held = null;
        step(dir);
      }
    };

    const onScroll = () => {
      if (pending !== null || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (pending === null) show(nearest());
      });
    };

    let debounce = 0;
    const hasScrollEnd = 'onscrollend' in window;
    const onScrollFallback = () => {
      window.clearTimeout(debounce);
      debounce = window.setTimeout(settle, 120);
    };

    // A mouse can drag the reel (touch and trackpads scroll it natively).
    const onPointerDown = (e: PointerEvent) => {
      dragged.current = false;
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      drag = { id: e.pointerId, x: e.clientX, left: track.scrollLeft, moved: false };
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!drag || drag.id !== e.pointerId) return;
      const dx = e.clientX - drag.x;
      if (!drag.moved) {
        if (Math.abs(dx) < 6) return;
        drag.moved = true;
        track.setPointerCapture(e.pointerId);
        track.classList.add('is-dragging');
      }
      track.scrollTo({ left: drag.left - dx, behavior: 'instant' });
    };
    const onPointerUp = (e: PointerEvent) => {
      const d = drag;
      drag = null;
      if (!d || !d.moved) return;
      dragged.current = true;
      if (track.hasPointerCapture(e.pointerId)) track.releasePointerCapture(e.pointerId);
      // Glide to the nearest sheet; snapping comes back once it lands. A
      // drag that ends right on one starts no scroll, so no scrollend: settle.
      const i = nearest();
      if (Math.abs(mid(slides[i]) - centre()) < 1) settle();
      else scrollTo(i);
    };

    track.addEventListener('scroll', onScroll, { passive: true });
    if (hasScrollEnd) track.addEventListener('scrollend', settle);
    else track.addEventListener('scroll', onScrollFallback, { passive: true });
    track.addEventListener('pointerdown', onPointerDown);
    track.addEventListener('pointermove', onPointerMove);
    track.addEventListener('pointerup', onPointerUp);
    track.addEventListener('pointercancel', onPointerUp);

    park(0, true);

    controls.current = {
      step,
      goTo,
      centred: () => pending ?? nearest(),
      beside: (i) => {
        const order = visual();
        const d = order.indexOf(i) - order.indexOf(pending ?? nearest());
        return d === 1 || d === -1 ? d : 0;
      },
    };

    return () => {
      controls.current = null;
      cancelAnimationFrame(frame);
      window.clearTimeout(debounce);
      track.removeEventListener('scroll', onScroll);
      track.removeEventListener('scrollend', settle);
      track.removeEventListener('scroll', onScrollFallback);
      track.removeEventListener('pointerdown', onPointerDown);
      track.removeEventListener('pointermove', onPointerMove);
      track.removeEventListener('pointerup', onPointerUp);
      track.removeEventListener('pointercancel', onPointerUp);
    };
  }, [n, projects]);

  const onCard = (e: MouseEvent, i: number) => {
    // The click that ends a drag is not a choice.
    if (dragged.current) {
      dragged.current = false;
      return;
    }
    const c = controls.current;
    // A pointer on a side sheet brings it to the middle; Enter, Space or a
    // click on the middle sheet opens the project.
    if (c && e.detail > 0 && i !== c.centred()) {
      const dir = c.beside(i);
      if (dir) c.step(dir);
      else c.goTo(i);
      return;
    }
    setOpenAt(i);
  };

  return (
    <div className="reel" role="region" aria-roledescription="carousel" aria-label="作品">
      {/* First in the source, so Previous and Next come before the slides;
          shown under them. */}
      <div className="reel__bar container">
        <p className="reel__hint label" aria-hidden="true">
          <span className="reel__hint-pointer">拖曳或用箭頭瀏覽</span>
          <span className="reel__hint-touch">左右滑動瀏覽</span>
        </p>
        <div className="reel__controls">
          <button type="button" className="btn btn--icon" aria-label="上一個專案" onClick={() => controls.current?.step(-1)}>
            <ArrowLeftIcon />
          </button>
          <div className="reel__markers" role="group" aria-label="選擇專案">
            {projects.map((p, i) => (
              <button
                key={p.name}
                type="button"
                aria-label={`第 ${i + 1} 個：${p.name}`}
                aria-current={i === current ? 'true' : undefined}
                onClick={() => controls.current?.goTo(i)}
              />
            ))}
          </div>
          <button type="button" className="btn btn--icon" aria-label="下一個專案" onClick={() => controls.current?.step(1)}>
            <ArrowRightIcon />
          </button>
        </div>
        <p className="reel__count" aria-hidden="true">
          <b>{pad(current + 1)}</b> / {pad(n)}
        </p>
      </div>

      <div ref={trackRef} className="reel__track">
        {projects.map((p, i) => {
          const cover = p.captures?.[0];
          return (
            <div
              key={p.name}
              className={`reel__slide${i === current ? ' is-current' : ''}`}
              role="group"
              aria-roledescription="slide"
              aria-label={`第 ${i + 1} 個，共 ${n} 個`}
            >
              <article className="reel__card crop">
                <p className="reel__meta label">
                  <span>{p.kind}</span>
                  <span>{p.year}</span>
                </p>
                <div className="reel__visual">
                  {cover ? (
                    <img
                      className={p.game ? 'reel__game-cover' : undefined}
                      src={asset(cover.src)}
                      alt=""
                      width={cover.width}
                      height={cover.height}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                    />
                  ) : p.schematic ? (
                    <>
                      <Schematic kind={p.schematic} />
                      <span className="reel__note label">示意圖</span>
                    </>
                  ) : null}
                  {p.game === 'harbor-start' ? (
                    /* Each cover light is masked in the original image's pixel coordinates. */
                    <svg className="reel__lights" viewBox="0 0 262 180" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
                      {[75, 103, 131, 159, 187].map((x) => (
                        <circle key={x} cx={x} cy="31" r="10" />
                      ))}
                    </svg>
                  ) : null}
                  {!p.game ? (
                    <span className="reel__go" aria-hidden="true">
                      <ArrowUpRightIcon />
                    </span>
                  ) : null}
                </div>
                <h3 className="reel__title">
                  <button type="button" aria-describedby={`reel-summary-${i}`} onClick={(e) => onCard(e, i)}>
                    {p.name}
                    {p.game ? (
                      <span className="reel__play">
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
                          <path d="M2 1 11 6 2 11Z" />
                        </svg>
                        直接玩
                      </span>
                    ) : (
                      <span className="visually-hidden">，看詳情</span>
                    )}
                  </button>
                </h3>
                <p id={`reel-summary-${i}`} className="reel__summary">
                  {p.summary}
                </p>
              </article>
            </div>
          );
        })}
      </div>

      <p className="visually-hidden" role="status" aria-live="polite">
        {status}
      </p>

      <ProjectDialog projects={projects} index={openAt} onIndex={setOpenAt} onClose={() => setOpenAt(null)} />
    </div>
  );
}
