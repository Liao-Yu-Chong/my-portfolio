'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createScene, liveries } from './scene';
import styles from './HarborStart.module.css';

const labels = {
  idle: '開始挑戰',
  waiting: '等燈熄滅',
  go: '起跑！',
  early: '再試一次',
  result: '再跑一次',
};
type Phase = keyof typeof labels;

const instructions = '五盞紅燈全熄時，立刻起跑。';
const storageKey = 'portfolio:harbor-start';
const timeout = 10_000;

function readScores() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
    return {
      team: Number.isInteger(saved?.team) && liveries[saved.team] ? Number(saved.team) : 0,
      best: Number.isInteger(saved?.best) && saved.best >= 0 && saved.best < timeout ? Number(saved.best) : null,
    };
  } catch {
    return { team: 0, best: null };
  }
}

export default function HarborStart() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const start = useRef<HTMLButtonElement>(null);
  const scene = useRef<ReturnType<typeof createScene> | null>(null);
  const lights = useRef(5);
  const lightsOut = useRef(0);
  const handledPress = useRef(false);
  const [phase, setPhase] = useState<Phase>('idle');
  const [message, setMessage] = useState(instructions);
  const [last, setLast] = useState<number | null>(null);
  const [{ team, best }, setScores] = useState(readScores);
  const active = phase === 'waiting' || phase === 'go';

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ team, best }));
    } catch {
      // The game is still playable with storage disabled.
    }
  }, [team, best]);

  useLayoutEffect(() => {
    const view = canvas.current!;
    const game = (scene.current ??= createScene(view));
    const dark = matchMedia('(prefers-color-scheme: dark)');
    const layout = () => {
      const mode = document.documentElement.dataset.mode;
      game.layout(team, mode ? mode === 'dark' : dark.matches);
      game.draw(lights.current);
    };
    layout();
    const size = new ResizeObserver(layout);
    size.observe(view);
    dark.addEventListener('change', layout);
    return () => {
      size.disconnect();
      dark.removeEventListener('change', layout);
    };
  }, [team]);

  useEffect(() => {
    // A cached game can mount before its parent calls showModal(). Wait for
    // native dialog focus before putting Space on the launch button.
    const frame = requestAnimationFrame(() => start.current?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(frame);
  }, []);

  useLayoutEffect(() => {
    const game = scene.current!;
    let frame = 0;
    let timer = 0;
    function show(count: number) {
      lights.current = count;
      game.draw(count);
    }

    if (phase === 'waiting') {
      // Draw the signal and start the clock in the same paint cycle.
      const nextLight = () => {
        if (lights.current === 5) {
          show(0);
          lightsOut.current = performance.now();
          setPhase('go');
          setMessage('燈滅了，現在按！');
          return;
        }
        show(lights.current + 1);
        const delay = lights.current === 5 ? 840 + Math.random() * 1770 : 590;
        timer = window.setTimeout(() => {
          frame = requestAnimationFrame(nextLight);
        }, delay);
      };
      lights.current = 0;
      nextLight();
    } else if (phase === 'go') {
      timer = window.setTimeout(() => {
        setPhase('idle');
        setMessage('超過 10 秒，這回合不計時。');
      }, timeout);
    } else if (phase === 'result') {
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const launch = performance.now();
        const drive = (now: number) => {
          const elapsed = now - launch;
          game.draw(0, elapsed);
          if (elapsed < 1240) frame = requestAnimationFrame(drive);
        };
        frame = requestAnimationFrame(drive);
      }
    } else {
      show(5);
    }

    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [phase]);

  useEffect(() => {
    if (!active) return;
    const interrupt = () => {
      if (!document.hidden) return;
      setPhase('idle');
      setMessage('回合已中斷，請重新起跑。');
    };
    document.addEventListener('visibilitychange', interrupt);
    return () => document.removeEventListener('visibilitychange', interrupt);
  }, [active]);

  function play() {
    if (!active) {
      setLast(null);
      setPhase('waiting');
      setMessage('紅燈亮起後，等五盞燈全熄再按。');
    } else if (phase === 'waiting') {
      setPhase('early');
      setMessage('搶跑！等五盞紅燈全熄再按。');
    } else {
      const ms = Math.round(performance.now() - lightsOut.current);
      const note =
        best === null
          ? '第一次起跑成功！'
          : ms < best
            ? '刷新最佳紀錄！'
            : ms === best
              ? '追平最佳紀錄！'
              : `比最佳慢 ${ms - best} ms。`;
      if (best === null || ms < best) setScores({ team, best: ms });
      setLast(ms);
      setPhase('result');
      setMessage(`${ms} ms，${note}`);
    }
  }

  return (
    <section className={styles.game} aria-label="F1 Grid 起跑反應挑戰" data-phase={phase}>
      <div className={styles.bar}>
        <strong className={styles.brand}>
          <svg aria-hidden="true" width="36" height="24" viewBox="0 0 38 24" fill={liveries[team].color}>
            <path d="M0 22 13 2h6L6 22zm10 0L23 2h6L16 22zm10 0L33 2h5L25 22z" />
          </svg>
          F1 Grid
        </strong>
        <span className={styles.title}>起跑反應挑戰</span>
        <div className={styles.paints} role="group" aria-label="賽車塗裝">
          <span>塗裝</span>
          {liveries.map((paint, i) => (
            <button
              key={paint.name}
              type="button"
              aria-label={`${paint.name}塗裝`}
              aria-pressed={team === i}
              onClick={(event) => {
                setScores({ team: i, best });
                if (event.detail) start.current?.focus({ preventScroll: true });
              }}
            >
              <span style={{ backgroundColor: paint.color }} />
            </button>
          ))}
        </div>
      </div>

      <div className={styles.track}>
        <canvas ref={canvas} width={400} height={180} aria-hidden="true" />
        <span className={styles.city}>
          <svg
            aria-hidden="true"
            width="15"
            height="15"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M10 18S3.5 11.5 3.5 8a6.5 6.5 0 0 1 13 0C16.5 11.5 10 18 10 18Z" />
            <circle cx="10" cy="8" r="2" />
          </svg>
          高雄港
        </span>
      </div>

      <div className={styles.dash}>
        <div className={styles.score}>
          <span>本次反應</span>
          <strong>{last ?? '—'}</strong> ms
        </div>
        <div className={styles.score}>
          <span>
            <svg
              aria-hidden="true"
              width="14"
              height="14"
              viewBox="0 0 18 18"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinejoin="round"
              fill="none"
            >
              <path d="M5 2h8v5q0 5-4 5T5 7ZM5 4H1.5Q2 9 6 9m7-5h3.5Q16 9 12 9M9 12v4m-4 0h8" />
            </svg>
            最佳紀錄
          </span>
          <strong>{best ?? '—'}</strong> ms
        </div>
        <button
          ref={start}
          className={styles.start}
          type="button"
          style={active ? undefined : { backgroundColor: liveries[team].button }}
          aria-describedby="harbor-status"
          onKeyDown={(event) => {
            if (event.key !== ' ' && event.key !== 'Enter') return;
            event.preventDefault();
            if (!event.repeat) play();
          }}
          onKeyUp={(event) => {
            // A touch followed by Space can still synthesize a click on release.
            if (event.key === ' ') event.preventDefault();
          }}
          onPointerDown={(event) => {
            // Score the press, not the later release. Only count it once.
            if (!event.isPrimary || event.button !== 0) return;
            handledPress.current = active;
            if (active) play();
          }}
          onClick={(event) => {
            if (!event.detail || !handledPress.current) play();
            handledPress.current = false;
          }}
        >
          {labels[phase]}
          <svg
            aria-hidden="true"
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.3"
          >
            <path d="m3 4 6 6-6 6m8-12 6 6-6 6" />
          </svg>
        </button>
      </div>
      <div className={styles.status}>
        <span id="harbor-status" role="status" aria-atomic="true">
          {message}
        </span>
        <span className={styles.hotkey}>
          <kbd>Space</kbd> 空白鍵
        </span>
      </div>
    </section>
  );
}
