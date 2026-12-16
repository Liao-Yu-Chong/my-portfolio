'use client';

import { useEffect } from 'react';

/**
 * Mark each heading, contact line and signature once. CSS adds the motion
 * only after intersection, so a delayed script can't hide any content.
 */
export function RevealObserver() {
  useEffect(() => {
    const targets = document.querySelectorAll('[data-reveal]');
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.08 },
    );
    targets.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return null;
}
