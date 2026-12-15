import type { CSSProperties } from 'react';
import { route } from '@/lib/site-data';
import { SectionHeader } from '@/components/ui/SectionHeader';

/** How long each stop holds still, and how long the drive to the next one
    takes, in svh of scrolling. globals.css sizes the route from the same two
    numbers, so the timing and the height can't drift apart. */
const HOLD = 45;
const DRIVE = 75;

/** Rows of the dotted ground, nearest first; enough to reach the horizon. */
const GROUND_ROWS = 20;

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * The scroll-to-travel curve as a linear() easing: flat while a stop holds,
 * an ease-in-out between stops. Output is the share of the route travelled
 * (0 at the first stop, 1 at the last); input is the share of the scroll.
 */
function travelEasing(n: number): string {
  if (n < 2) return 'linear';
  const total = n * HOLD + (n - 1) * DRIVE;
  const at = (svh: number) => `${((svh / total) * 100).toFixed(2)}%`;
  const value = (stop: number) => (stop / (n - 1)).toFixed(4);
  const points: string[] = [];
  let svh = 0;
  for (let i = 0; i < n; i++) {
    points.push(`${value(i)} ${at(svh)}`);
    svh += HOLD;
    points.push(`${value(i)} ${at(svh)}`);
    if (i === n - 1) break;
    for (let s = 1; s < 8; s++) {
      const x = s / 8;
      points.push(`${value(i + x * x * (3 - 2 * x))} ${at(svh + DRIVE * x)}`);
    }
    svh += DRIVE;
  }
  return `linear(${points.join(', ')})`;
}

/**
 * About, as the road so far. Scrolling drives forward along a dotted road:
 * each stop (a job, then what's next) comes up from the distance, holds in
 * front of the reader, then passes. The motion is CSS only, a scroll-driven
 * animation of one number (--route-t) that every stop reads its depth from.
 *
 * Without scroll-driven animations, or under reduced motion, the same list is
 * simply a row of sheets in order; nothing here needs script.
 */
export function Intro() {
  const { stops } = route;
  const n = stops.length;
  const vars = {
    '--n': n,
    '--hold': HOLD,
    '--drive': DRIVE,
    '--route-ease': travelEasing(n),
  } as CSSProperties;

  return (
    <section id="intro" className="section" aria-labelledby="intro-title">
      <div className="container">
        <SectionHeader id="intro-title" title={route.title} lead={route.lead} />
      </div>

      <div className="route" style={vars}>
        {/* Where the rail's links land: one point per stop, placed where the
            scroll holds that stop in front. */}
        {stops.map((s, i) => (
          <span key={s.where} id={`route-${i + 1}`} className="route__waypoint" style={{ '--i': i } as CSSProperties} />
        ))}

        <div className="route__stage">
          {/* The ground: rows of dots across the road, each one a fixed
              distance further on, with an orange dash down the middle. CSS
              places every row by its distance, so they come toward the
              reader as --route-t grows. */}
          <div className="route__ground" aria-hidden="true" style={{ '--rows': GROUND_ROWS } as CSSProperties}>
            {Array.from({ length: GROUND_ROWS }, (_, k) => (
              <i key={k} className="route__row" style={{ '--k': k } as CSSProperties} />
            ))}
          </div>

          <ol className="route__stops container">
            {stops.map((s, i) => (
              <li
                key={s.where}
                className="route__stop"
                style={{ '--i': i, '--side': i % 2 ? 1 : -1 } as CSSProperties}
              >
                <article className="route__sheet crop" aria-labelledby={`route-stop-${i + 1}`}>
                  <p className="route__when label">
                    <span>{s.when}</span>
                    <span aria-hidden="true">
                      {pad(i + 1)} / {pad(n)}
                    </span>
                  </p>
                  <h3 id={`route-stop-${i + 1}`}>{s.where}</h3>
                  <p className="route__line">{s.line}</p>
                  <p className="route__text">{s.text}</p>
                  {s.tags ? (
                    <ul className="tags" aria-label="使用技術">
                      {s.tags.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                  ) : null}
                </article>
              </li>
            ))}
          </ol>

          <nav className="route__rail container" aria-label="路線各站">
            <p className="route__count" aria-hidden="true">
              <b />
              <span> / {pad(n)}</span>
            </p>
            <ol className="route__marks">
              {stops.map((s, i) => (
                <li key={s.where} style={{ '--i': i } as CSSProperties}>
                  <a href={`#route-${i + 1}`}>
                    <span className="route__pin" aria-hidden="true" />
                    <span>
                      {s.short}
                      {s.where !== s.short ? <span className="route__place"> {s.where}</span> : null}
                    </span>
                  </a>
                </li>
              ))}
            </ol>
            <p className="route__hint label" aria-hidden="true">
              往下捲
            </p>
          </nav>
        </div>
      </div>
    </section>
  );
}
