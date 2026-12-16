'use client';

import { useEffect, useRef } from 'react';

const PITCH = 24;
const WAVE_MS = 1100;
type Point = { x: number; y: number };

/** The hero's paper grid gives way under a pointer, then settles back onto
 * its original registration. Leave the CSS paper intact until the first draw. */
export function ProofGrid() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const hero = canvas.parentElement!;
    const motion = matchMedia('(prefers-reduced-motion: no-preference) and (forced-colors: none)');
    const dark = matchMedia('(prefers-color-scheme: dark)');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0,
      height = 0,
      frame = 0,
      lastTime = 0;
    let dot = '',
      ink = '';
    let wave: (Point & { start: number }) | null = null;
    let pointer: Point | null = null;
    const lens = { x: 0, y: 0, strength: 0 };

    function schedule() {
      if (!frame && motion.matches) frame = requestAnimationFrame(paint);
    }

    const paint = (now: number) => {
      frame = 0;
      const dt = Math.min(50, now - lastTime);
      lastTime = now;
      const follow = 1 - Math.exp(-dt / 55);
      if (pointer) {
        lens.x += (pointer.x - lens.x) * follow;
        lens.y += (pointer.y - lens.y) * follow;
      }
      const target = pointer ? 1 : 0;
      lens.strength += (target - lens.strength) * follow;
      const age = wave ? (now - wave.start) / WAVE_MS : 1;
      if (age >= 1) wave = null;
      const radius = Math.min(width * 0.7, 580) * age;

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = dot;
      ctx.beginPath();
      const highlights: (Point & { intensity: number })[] = [];
      for (let y = 1; y < height; y += PITCH) {
        for (let x = 1; x < width; x += PITCH) {
          const dx = x - lens.x,
            dy = y - lens.y;
          const pressure = lens.strength * Math.max(0, 1 - (dx * dx + dy * dy) / 24000) ** 3;
          let px = x + dx * pressure * 0.42;
          let py = y + dy * pressure * 0.42;
          let intensity = pressure;
          if (wave && age >= 0) {
            const wx = x - wave.x,
              wy = y - wave.y;
            const distance = Math.max(1, Math.hypot(wx, wy));
            const delta = (distance - radius) / 64;
            if (Math.abs(delta) < 1) {
              const crest = (1 - delta * delta) ** 2 * (1 - age);
              const shift = (Math.sin(delta * Math.PI) * crest * 15) / distance;
              px += wx * shift;
              py += wy * shift;
              intensity = Math.max(intensity, crest);
            }
          }
          ctx.moveTo(px + 1.2, py);
          ctx.arc(px, py, 1.2, 0, Math.PI * 2);
          if (intensity > 0.015) highlights.push({ x: px, y: py, intensity });
        }
      }
      ctx.fill();
      ctx.fillStyle = ink;
      for (const h of highlights) {
        const r = 1 + 1.35 * h.intensity;
        ctx.globalAlpha = 0.82 * h.intensity;
        ctx.fillRect(h.x - r, h.y - r, 2 * r, 2 * r);
      }
      ctx.globalAlpha = 1;
      if (!canvas.hasAttribute('data-ready')) canvas.dataset.ready = '';

      // No idle loop, even when the pointer rests on the page.
      const moving = pointer && Math.hypot(pointer.x - lens.x, pointer.y - lens.y) > 0.1;
      if (wave || moving || Math.abs(target - lens.strength) > 0.002) schedule();
    };

    const layout = () => {
      if (!motion.matches) {
        cancelAnimationFrame(frame);
        frame = lens.strength = 0;
        wave = pointer = null;
        delete canvas.dataset.ready;
        return;
      }
      const style = getComputedStyle(canvas);
      dot = style.getPropertyValue('--color-dot');
      ink = style.getPropertyValue('--color-accent');
      const ratio = Math.min(2, window.devicePixelRatio);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      if (canvas.width !== Math.round(width * ratio)) canvas.width = Math.round(width * ratio);
      if (canvas.height !== Math.round(height * ratio)) canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      schedule();
    };
    const point = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };
    const move = (e: PointerEvent) => {
      if (!motion.matches || e.pointerType === 'touch') return;
      pointer = point(e);
      if (lens.strength < 0.002) Object.assign(lens, pointer);
      schedule();
    };
    const leave = () => {
      pointer = null;
      schedule();
    };
    const ripple = (e: PointerEvent) => {
      if (!motion.matches || e.button !== 0) return;
      wave = { ...point(e), start: performance.now() };
      schedule();
    };

    layout();
    if (motion.matches && hero.getBoundingClientRect().bottom > 0) {
      wave = { x: width * 0.73, y: height * 0.34, start: performance.now() + 180 };
    }
    const resize = new ResizeObserver(layout);
    resize.observe(canvas);
    const mode = new MutationObserver(layout);
    mode.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] });
    dark.addEventListener('change', layout);
    motion.addEventListener('change', layout);
    hero.addEventListener('pointermove', move);
    hero.addEventListener('pointerleave', leave);
    hero.addEventListener('pointerdown', ripple);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      mode.disconnect();
      dark.removeEventListener('change', layout);
      motion.removeEventListener('change', layout);
      hero.removeEventListener('pointermove', move);
      hero.removeEventListener('pointerleave', leave);
      hero.removeEventListener('pointerdown', ripple);
    };
  }, []);

  return <canvas ref={ref} className="proof__grid" aria-hidden="true" />;
}
