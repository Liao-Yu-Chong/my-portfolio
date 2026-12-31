'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import type { Project } from '@/lib/site-data';
import { asset } from '@/lib/asset';
import { ButtonLink } from '@/components/ui/Cta';
import { CaseResult } from '@/components/site/CaseResult';
import { Schematic } from '@/components/site/Schematic';
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon, CloseIcon, GitHubIcon } from '@/components/ui/Icons';

const pad = (n: number) => String(n).padStart(2, '0');
const HarborStart = dynamic(() => import('@/components/site/harbor/HarborStart'), {
  loading: () => <p role="status">載入賽道中…</p>,
});

type Props = {
  projects: Project[];
  /** The project to show, or null while closed. */
  index: number | null;
  onIndex: (i: number) => void;
  onClose: () => void;
};

/**
 * A project, opened: one modal sheet over the page, the native <dialog>, so
 * focus, Esc, the back gesture, the inert page and focus going back to the
 * card all come from the browser. It pages through the projects in place;
 * the captures (or the schematic) sit on the left, the story and the links
 * on the right.
 */
export function ProjectDialog({ projects, index, onIndex, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [shot, setShot] = useState(0);
  const [said, setSaid] = useState('');
  // The last project shown stays rendered after closing, so the sheet fades
  // out with its content rather than empty.
  const [at, setAt] = useState(index);
  if (index !== null && index !== at) setAt(index);

  const n = projects.length;
  const p = at === null ? null : projects[at];

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (index === null) {
      if (d.open) d.close();
      return;
    }
    if (!d.open) d.showModal();
    // A project starts at its first capture, from the top.
    setShot(0);
    d.scrollTop = 0;
  }, [index]);

  // closedby="any" lets a click outside close it; where the attribute isn't
  // supported (Safari), a press and a release both outside the sheet do.
  useEffect(() => {
    const d = ref.current;
    if (!d || 'closedBy' in HTMLDialogElement.prototype) return;
    const outside = (e: PointerEvent) => {
      const r = d.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    const down = (e: PointerEvent) => (pressedOutside = outside(e));
    const up = (e: PointerEvent) => {
      if (pressedOutside && outside(e)) d.close();
    };
    d.addEventListener('pointerdown', down);
    d.addEventListener('pointerup', up);
    return () => {
      d.removeEventListener('pointerdown', down);
      d.removeEventListener('pointerup', up);
    };
  }, []);

  const go = (dir: 1 | -1) => {
    if (at === null) return;
    const next = (at + dir + n) % n;
    onIndex(next);
    setSaid(`第 ${next + 1} 個，共 ${n} 個：${projects[next].name}`);
  };

  const captures = p?.captures ?? [];
  const capture = captures[shot] ?? captures[0];

  return (
    <dialog
      ref={ref}
      className="project-dialog"
      aria-labelledby="project-dialog-title"
      onClose={() => {
        setSaid('');
        onClose();
      }}
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      {p && at !== null ? (
        <>
          {/* First, so this 1px box sits at the top and never makes the
              sheet scroll. */}
          <p className="visually-hidden" role="status" aria-live="polite">
            {said}
          </p>

          <div className="project-dialog__bar">
            <form method="dialog">
              <button className="btn btn--sm">
                <CloseIcon />
                關閉
              </button>
            </form>
            <p className="project-dialog__count label" aria-hidden="true">
              {pad(at + 1)} / {pad(n)}
            </p>
            <div className="project-dialog__nav">
              <button type="button" className="btn btn--sm btn--icon" aria-label="上一個專案" onClick={() => go(-1)}>
                <ArrowLeftIcon />
              </button>
              <button type="button" className="btn btn--sm btn--icon" aria-label="下一個專案" onClick={() => go(1)}>
                <ArrowRightIcon />
              </button>
            </div>
          </div>

          <div key={p.name} className={`project-dialog__body${p.game ? ' project-dialog__body--game' : ''}`}>
            <div className="project-dialog__media">
              {p.game === 'harbor-start' ? (
                index !== null ? <HarborStart /> : null
              ) : capture ? (
                <>
                  <figure key={capture.src} className="gallery">
                    <div className="gallery__frame crop">
                      {/* The figcaption says what the capture shows. */}
                      <img src={asset(capture.src)} alt="" width={capture.width} height={capture.height} />
                    </div>
                    <figcaption className="gallery__caption">{capture.caption}</figcaption>
                  </figure>
                  {captures.length > 1 ? (
                    <ul className="gallery__thumbs" aria-label="切換截圖">
                      {captures.map((c, k) => (
                        <li key={c.src}>
                          <button type="button" aria-pressed={k === shot} onClick={() => setShot(k)}>
                            <img src={asset(c.src)} alt="" width={c.width} height={c.height} loading="lazy" decoding="async" />
                            <span>{c.label}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </>
              ) : p.schematic ? (
                <figure className="gallery">
                  <div className="gallery__frame crop">
                    <Schematic kind={p.schematic} />
                  </div>
                  <figcaption className="gallery__caption">示意圖，不是實際畫面。商業專案不在這裡展示截圖，只畫出它是哪一種介面。</figcaption>
                </figure>
              ) : null}
            </div>

            <div className="project-dialog__info">
              <p className="project-dialog__meta label">
                <span>{p.kind}</span>
                <span>{p.year}</span>
              </p>
              <h1 id="project-dialog-title">{p.name}</h1>
              <p className="project-dialog__context label">{p.context}</p>
              <p className="project-dialog__desc">{p.description}</p>
              {p.result ? (
                <section className="project-dialog__result" aria-labelledby="project-dialog-result">
                  <h2 id="project-dialog-result" className="label">
                    {p.result.name}
                  </h2>
                  <CaseResult data={p.result} />
                </section>
              ) : null}
              <ul className="tags" aria-label="使用技術">
                {p.tags.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              {p.live || p.github ? (
                <div className="project-dialog__actions">
                  {p.live ? (
                    <ButtonLink href={p.live} primary external>
                      Live Demo
                      <ArrowUpRightIcon />
                      <span className="visually-hidden"> {p.name}</span>
                    </ButtonLink>
                  ) : null}
                  {p.github ? (
                    <ButtonLink href={p.github} external>
                      <GitHubIcon />
                      GitHub<span className="visually-hidden"> {p.name}</span>
                    </ButtonLink>
                  ) : null}
                </div>
              ) : p.privateNote ? (
                <p className="project-dialog__private label">{p.privateNote}</p>
              ) : null}
            </div>
          </div>
        </>
      ) : null}
    </dialog>
  );
}
