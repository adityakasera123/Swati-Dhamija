'use client';

import { useEffect, useRef } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useLenisVelocity } from '@/hooks/useLenisScroll';
import styles from './FloatingObjects.module.scss';

const OBJECTS = [
  { id: 'ring', depth: 18, speed: 0.55, phase: 0.2, rotSpeed: 10 },
  { id: 'cross', depth: 28, speed: 0.72, phase: 1.7, rotSpeed: -14 },
  { id: 'spark', depth: 22, speed: 0.64, phase: 3.1, rotSpeed: 18 },
  { id: 'arc', depth: 16, speed: 0.48, phase: 4.4, rotSpeed: -8 },
];

/**
 * Subtle ambient architectural/editorial objects that float smoothly
 * and respond to pointer parallax + scroll velocity using GPU transforms.
 */
export function FloatingObjects() {
  const reducedMotion = useReducedMotion();
  const finePointer = useMediaQuery('(hover: hover) and (pointer: fine)', false);
  const itemRefs = useRef([]);
  const pointerRef = useRef({ tx: 0, ty: 0, x: 0, y: 0 });
  const scrollVelRef = useRef(0);

  useLenisVelocity((detail) => {
    scrollVelRef.current = Math.max(-35, Math.min(35, detail.velocity || 0));
  });

  useEffect(() => {
    if (reducedMotion) return undefined;

    const onPointerMove = (e) => {
      if (!finePointer) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      pointerRef.current.tx = nx;
      pointerRef.current.ty = ny;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let rafId = null;
    let lastTime = performance.now();
    let elapsed = 0;
    let smoothVel = 0;

    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      const damp = 1 - Math.exp(-5 * dt);
      const p = pointerRef.current;
      p.x += (p.tx - p.x) * damp;
      p.y += (p.ty - p.y) * damp;

      smoothVel += (scrollVelRef.current - smoothVel) * damp;
      scrollVelRef.current *= Math.pow(0.08, dt);

      OBJECTS.forEach((obj, idx) => {
        const el = itemRefs.current[idx];
        if (!el) return;
        const floatX = Math.sin(elapsed * obj.speed + obj.phase) * 14;
        const floatY = Math.cos(elapsed * obj.speed * 0.85 + obj.phase) * 18;
        const px = p.x * obj.depth;
        const py = p.y * obj.depth - smoothVel * (obj.depth * 0.08);
        const rot = elapsed * obj.rotSpeed + smoothVel * 0.45;

        el.style.transform = `translate3d(${(floatX + px).toFixed(2)}px, ${(floatY + py).toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg)`;
      });

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [reducedMotion, finePointer]);

  if (reducedMotion) return null;

  return (
    <div className={styles.layer} aria-hidden="true">
      {/* 1. Dashed orbital ring */}
      <svg
        ref={(el) => {
          itemRefs.current[0] = el;
        }}
        className={`${styles.obj} ${styles.objRing}`}
        viewBox="0 0 64 64"
        fill="none"
      >
        <circle
          cx="32"
          cy="32"
          r="26"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeDasharray="5 6"
        />
        <circle cx="32" cy="6" r="2.5" fill="var(--accent)" />
      </svg>

      {/* 2. Viewfinder crosshair */}
      <svg
        ref={(el) => {
          itemRefs.current[1] = el;
        }}
        className={`${styles.obj} ${styles.objCross}`}
        viewBox="0 0 48 48"
        fill="none"
      >
        <path
          d="M24 6V16M24 32V42M6 24H16M32 24H42"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <circle cx="24" cy="24" r="4" stroke="var(--accent)" strokeWidth="1.4" />
      </svg>

      {/* 3. Editorial 4-point spark */}
      <svg
        ref={(el) => {
          itemRefs.current[2] = el;
        }}
        className={`${styles.obj} ${styles.objSpark}`}
        viewBox="0 0 48 48"
        fill="none"
      >
        <path
          d="M24 4 L27.5 20.5 L44 24 L27.5 27.5 L24 44 L20.5 27.5 L4 24 L20.5 20.5 Z"
          stroke="var(--accent)"
          strokeWidth="1.3"
        />
      </svg>

      {/* 4. Minimal geometric arc */}
      <svg
        ref={(el) => {
          itemRefs.current[3] = el;
        }}
        className={`${styles.obj} ${styles.objArc}`}
        viewBox="0 0 64 64"
        fill="none"
      >
        <path
          d="M12 48 A 28 28 0 0 1 48 12"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="48" cy="12" r="2.2" fill="var(--accent-2)" />
      </svg>
    </div>
  );
}
