'use client';

import { useEffect, useRef } from 'react';
import { manifestoContent } from '@/data/content';
import { DoodleUnderline } from '@/components/ui/Doodles';
import { registerGsapPlugins, gsap } from '@/lib/gsapConfig';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import styles from './Manifesto.module.scss';

const ACCENT_WORDS = new Set(['billboard,', 'ground,', 'team', 'idea.']);

export function Manifesto() {
  const sectionRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const words = manifestoContent.statement.split(' ');

  useEffect(() => {
    registerGsapPlugins();
    const el = sectionRef.current;
    if (!el || reducedMotion) return undefined;

    const ctx = gsap.context(() => {
      // Outline-to-fill scroll wipe illusion on giant headline
      gsap.fromTo(
        `.${styles.outlineFill}`,
        { clipPath: 'inset(0 100% 0 0)' },
        {
          clipPath: 'inset(0 0% 0 0)',
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top 78%',
            end: 'top 25%',
            scrub: 0.6,
          },
        },
      );

      // Hand-drawn SVG underline draws on scroll
      const underlinePath = el.querySelector('[data-draw]');
      if (underlinePath) {
        gsap.fromTo(
          underlinePath,
          { drawSVG: '0%' },
          {
            drawSVG: '100%',
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top 68%',
              end: 'top 32%',
              scrub: 0.5,
            },
          },
        );
      }

      // Word-by-word illumination scrubbed tightly to scroll
      const wordNodes = el.querySelectorAll('[data-word]');
      gsap.fromTo(
        wordNodes,
        { opacity: 0.16, y: 12 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.08,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: `.${styles.copyBlock}`,
            start: 'top 80%',
            end: 'bottom 48%',
            scrub: 0.55,
          },
        },
      );
    }, el);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section ref={sectionRef} id="manifesto" className={styles.manifesto} aria-label="Manifesto">
      <div className={styles.container}>
        <div className={styles.header}>
          <span className={styles.eyebrow}>{manifestoContent.label}</span>
          <span className={styles.handNote}>{manifestoContent.handNote}</span>
        </div>

        <div className={styles.outlineStage} aria-hidden="true">
          <div className={styles.outlineStack}>
            <span className={styles.outlineStroke}>{manifestoContent.outlineWord}</span>
            <span className={styles.outlineFill}>{manifestoContent.outlineWord}</span>
          </div>
          <DoodleUnderline className={styles.underline} />
        </div>

        <div className={styles.copyBlock}>
          <p className={styles.statement}>
            {words.map((word, idx) => (
              <span
                key={`${word}-${idx}`}
                data-word
                className={`${styles.word} ${ACCENT_WORDS.has(word.toLowerCase()) ? styles.wordAccent : ''}`}
              >
                {word}{' '}
              </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
