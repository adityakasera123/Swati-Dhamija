'use client';

import { useEffect, useRef } from 'react';
import { brands } from '@/data/content';
import { DoodleSparkle } from '@/components/ui/Doodles';
import { useLenisVelocity } from '@/hooks/useLenisScroll';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import styles from './Brands.module.scss';

export function Brands() {
  const sectionRef = useRef(null);
  const row1Ref = useRef(null);
  const row2Ref = useRef(null);
  const velocityRef = useRef(0);
  const reducedMotion = useReducedMotion();

  useLenisVelocity((detail) => {
    velocityRef.current = Math.max(-45, Math.min(45, detail.velocity || 0));
  });

  useEffect(() => {
    if (reducedMotion || brands.length === 0) return undefined;
    let rafId = null;
    let inView = true;
    let offset1 = 0;
    let offset2 = -50;
    let smoothVel = 0;

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    if (sectionRef.current) io.observe(sectionRef.current);

    let lastTime = performance.now();

    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (inView) {
        const damp = 1 - Math.exp(-8 * dt);
        smoothVel += (velocityRef.current - smoothVel) * damp;
        velocityRef.current *= Math.pow(0.08, dt);

        // Speed reacts fluidly to scroll velocity & direction (60fps-normalized)
        const boost = smoothVel * 0.72 * dt;
        const baseStep = 2.0 * dt;
        offset1 -= baseStep + Math.abs(boost) * (smoothVel >= 0 ? 1 : -0.6);
        offset2 += baseStep * 0.88 + Math.abs(boost) * (smoothVel >= 0 ? 1 : -0.6);

        if (offset1 <= -50) offset1 += 50;
        if (offset1 >= 0) offset1 -= 50;
        if (offset2 >= 0) offset2 -= 50;
        if (offset2 <= -50) offset2 += 50;

        const skew = Math.max(-7, Math.min(7, smoothVel * 0.16));

        if (row1Ref.current) {
          row1Ref.current.style.transform = `translate3d(${offset1}%, 0, 0) skewX(${-skew}deg)`;
        }
        if (row2Ref.current) {
          row2Ref.current.style.transform = `translate3d(${offset2}%, 0, 0) skewX(${skew}deg)`;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
    };
  }, [reducedMotion]);

  if (brands.length === 0) return null;

  return (
    <section ref={sectionRef} className={styles.brands} aria-label="Brands worked with">
      <div className={styles.container}>
        <div className={styles.header}>
          <span className={styles.eyebrow}>05 / Brands</span>
          <span className="placeholder-tag">Speed &amp; skew follow scroll · Empty `brands` to hide</span>
        </div>
      </div>

      <div className={styles.track}>
        <div ref={row1Ref} className={styles.row}>
          {[...brands, ...brands].map((brand, idx) => (
            <span key={`r1-${idx}`} className={styles.item}>
              {brand}
              <DoodleSparkle className={styles.spark} />
            </span>
          ))}
        </div>
      </div>

      <div className={styles.track}>
        <div ref={row2Ref} className={styles.row}>
          {[...brands, ...brands].map((brand, idx) => (
            <span key={`r2-${idx}`} className={styles.itemOutline}>
              {brand}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
