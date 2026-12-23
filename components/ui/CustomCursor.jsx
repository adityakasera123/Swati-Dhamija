'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import styles from './CustomCursor.module.scss';

const emptySubscribe = () => () => {};

export function CustomCursor() {
  const finePointer = useMediaQuery('(hover: hover) and (pointer: fine)', false);
  const reducedMotion = useReducedMotion();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const [label, setLabel] = useState('');
  const [visible, setVisible] = useState(false);

  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const visibleRef = useRef(false);
  const stateRef = useRef({
    tx: -100,
    ty: -100,
    rx: -100,
    ry: -100,
    vx: 0,
    vy: 0,
    activeLabel: '',
  });

  useEffect(() => {
    if (!mounted || !finePointer || reducedMotion) return undefined;

    document.documentElement.classList.add('has-custom-cursor');

    let rafId = null;

    const syncLabelAt = (x, y) => {
      const target = document.elementFromPoint(x, y)?.closest?.('[data-cursor]');
      const nextLabel = target?.getAttribute('data-cursor') || '';
      if (nextLabel !== stateRef.current.activeLabel) {
        stateRef.current.activeLabel = nextLabel;
        setLabel(nextLabel);
      }
    };

    const onPointerMove = (e) => {
      const s = stateRef.current;
      s.tx = e.clientX;
      s.ty = e.clientY;
      if (!visibleRef.current) {
        visibleRef.current = true;
        setVisible(true);
      }

      const target = e.target?.closest?.('[data-cursor]');
      const nextLabel = target?.getAttribute('data-cursor') || '';
      if (nextLabel !== s.activeLabel) {
        s.activeLabel = nextLabel;
        setLabel(nextLabel);
      }
    };

    const onScroll = () => {
      const s = stateRef.current;
      if (s.tx >= 0 && s.ty >= 0) syncLabelAt(s.tx, s.ty);
    };

    const onLeave = () => {
      visibleRef.current = false;
      setVisible(false);
    };
    const onEnter = () => {
      visibleRef.current = true;
      setVisible(true);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    document.addEventListener('mouseenter', onEnter);

    let lastScrollY = window.scrollY;
    let lastTime = performance.now();

    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const damp = 1 - Math.exp(-14 * dt);

      const s = stateRef.current;
      if (window.scrollY !== lastScrollY) {
        lastScrollY = window.scrollY;
        if (s.tx >= 0 && s.ty >= 0) syncLabelAt(s.tx, s.ty);
      }
      const dx = s.tx - s.rx;
      const dy = s.ty - s.ry;
      s.rx += dx * damp;
      s.ry += dy * damp;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${s.tx}px, ${s.ty}px, 0) translate(-50%, -50%)`;
      }

      if (ringRef.current) {
        const speed = Math.min(28, Math.hypot(dx, dy));
        const hasLabel = Boolean(s.activeLabel);
        if (hasLabel) {
          ringRef.current.style.transform = `translate3d(${s.rx}px, ${s.ry}px, 0) translate(-50%, -50%) scale(1)`;
        } else {
          const angle = Math.atan2(dy, dx) * (180 / Math.PI);
          const stretchX = 1 + speed * 0.028;
          const stretchY = Math.max(0.72, 1 - speed * 0.015);
          ringRef.current.style.transform = `translate3d(${s.rx}px, ${s.ry}px, 0) translate(-50%, -50%) rotate(${angle}deg) scale(${stretchX}, ${stretchY})`;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      document.documentElement.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('mouseleave', onLeave);
      document.removeEventListener('mouseenter', onEnter);
    };
  }, [mounted, finePointer, reducedMotion]);

  if (!mounted || !finePointer || reducedMotion) return null;

  return createPortal(
    <div
      className={`${styles.cursorLayer} ${visible ? styles.visible : ''}`}
      aria-hidden="true"
    >
      <div
        ref={dotRef}
        className={`${styles.dot} ${label ? styles.dotHidden : ''}`}
      />
      <div
        ref={ringRef}
        className={`${styles.ring} ${label ? styles.ringLabelled : ''}`}
      >
        {label && <span className={styles.label}>{label}</span>}
      </div>
    </div>,
    document.body,
  );
}
