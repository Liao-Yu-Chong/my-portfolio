'use client';

import { useEffect } from 'react';
import { mountPointerEffects } from '@/lib/pointer-effects';

const surfaces = `.btn, .site-menu a, .avatar, .route__sheet, .reel__card, .specimen,
  .board, .contacts a, .project-dialog, .gallery__frame, .gallery__thumbs button`;

export function PointerEffects() {
  useEffect(() => mountPointerEffects(surfaces), []);
  return null;
}
