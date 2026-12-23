'use client';

import { useEffect, useRef } from 'react';
import { registerGsapPlugins, gsap } from '@/lib/gsapConfig';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import styles from './OpticalTunnel.module.scss';

const RING_COUNT = 12;

export function OpticalTunnel() {
  const sectionRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return undefined;
    registerGsapPlugins();

    const el = sectionRef.current;
    const ctx = gsap.context(() => {
      const rings = gsap.utils.toArray(`.${styles.ring}`);
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: 'top 20%',
          end: 'bottom 80%',
          scrub: 0.55,
        },
      });

      // Continuous radial tunnel zoom & counter-twist across full 0 -> 1 scroll
      rings.forEach((ring, i) => {
        const dir = i % 2 === 0 ? 1 : -1;
        tl.fromTo(
          ring,
          {
            scale: 0.22 + i * 0.07,
            rotate: dir * 6,
            opacity: 0.16 + (i / RING_COUNT) * 0.52,
          },
          {
            scale: 1.65 + i * 0.26,
            rotate: dir * -32,
            opacity: i < 4 ? 0.9 : 0.18,
            duration: 1,
            ease: 'none',
          },
          0,
        );
      });

      tl.fromTo(
        `.${styles.kicker}`,
        { y: 12, opacity: 0.35 },
        { y: -76, opacity: 0.1, duration: 1, ease: 'none' },
        0,
      );

      tl.fromTo(
        `.${styles.centerWord}`,
        { scale: 0.62, opacity: 0, y: 18 },
        { scale: 1.0, opacity: 1, y: 0, duration: 0.38, ease: 'power1.out' },
        0,
      );

      // Brief beat at full opacity (0.38 -> 0.56) while rings keep moving, then zoom out
      tl.to(
        `.${styles.centerWord}`,
        { scale: 1.52, opacity: 0, y: -16, duration: 0.44, ease: 'power1.in' },
        0.56,
      );
    }, el);

    return () => ctx.revert();
  }, [reducedMotion]);

  if (reducedMotion) {
    return (
      <div className={styles.reducedBanner} aria-hidden="true">
        <span>Entering Campaign Reel</span>
      </div>
    );
  }

  return (
    <section
      ref={sectionRef}
      className={styles.tunnelRunway}
      aria-label="Transition to campaign flight"
    >
      <div className={styles.stickyViewport}>
        <div className={styles.ringsLayer} aria-hidden="true">
          {Array.from({ length: RING_COUNT }).map((_, i) => (
            <div
              key={i}
              className={`${styles.ring} ${i === 3 || i === 8 ? styles.ringAccent : ''}`}
            />
          ))}
        </div>

        <div className={styles.centerCopy}>
          <span className={styles.kicker}>Now Entering</span>
          <p className={styles.centerWord}>The Reel</p>
        </div>
      </div>
    </section>
  );
}
