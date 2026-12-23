'use client';

import { useEffect, useRef } from 'react';
import { registerGsapPlugins, gsap } from '@/lib/gsapConfig';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import styles from './WarpedKineticType.module.scss';

export function WarpedKineticType({
  text = 'AGENCY ROOTS  ✦  ATL & BTL CRAFT  ✦  BRAND LEADERSHIP  ✦  ',
}) {
  const wrapRef = useRef(null);
  const textPathRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !wrapRef.current || !textPathRef.current) return undefined;
    registerGsapPlugins();

    const scrollOffsetRef = { value: 0 };
    let driftOffset = 0;
    let lastTime = performance.now();
    let rafId = null;

    const ctx = gsap.context(() => {
      gsap.to(scrollOffsetRef, {
        value: -24,
        ease: 'none',
        scrollTrigger: {
          trigger: wrapRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.45,
        },
      });
    }, wrapRef);

    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      driftOffset -= 1.2 * dt;
      if (driftOffset <= -33.33) driftOffset += 33.33;
      if (textPathRef.current) {
        textPathRef.current.setAttribute(
          'startOffset',
          `${(driftOffset + scrollOffsetRef.value).toFixed(3)}%`,
        );
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ctx.revert();
    };
  }, [reducedMotion]);

  return (
    <div ref={wrapRef} className={styles.wrap} aria-hidden="true">
      <svg viewBox="0 0 1440 160" className={styles.svg} preserveAspectRatio="xMidYMid slice">
        <defs>
          <path
            id="warped-kinetic-wave"
            d="M -260 95 C 40 20, 320 155, 620 82 C 920 10, 1200 150, 1500 78 C 1700 32, 1920 110, 2120 75"
          />
        </defs>
        <text className={styles.waveText}>
          <textPath ref={textPathRef} href="#warped-kinetic-wave" startOffset="0%">
            {text.repeat(3)}
          </textPath>
        </text>
      </svg>
    </div>
  );
}
