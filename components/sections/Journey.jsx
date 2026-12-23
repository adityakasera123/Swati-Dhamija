'use client';

import { useEffect, useRef } from 'react';
import { journeyMilestones } from '@/data/content';
import { registerGsapPlugins, gsap } from '@/lib/gsapConfig';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import styles from './Journey.module.scss';

export function Journey() {
  const sectionRef = useRef(null);
  const pathRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !sectionRef.current || !pathRef.current) return undefined;
    registerGsapPlugins();

    const ctx = gsap.context(() => {
      // Hand-drawn winding ink path draws itself smoothly from agency days → manager
      gsap.fromTo(
        pathRef.current,
        { drawSVG: '0%' },
        {
          drawSVG: '100%',
          ease: 'none',
          scrollTrigger: {
            trigger: `.${styles.timeline}`,
            start: 'top 76%',
            end: 'bottom 68%',
            scrub: 0.75,
          },
        },
      );

      // Reveal milestone cards with editorial lift
      const cards = gsap.utils.toArray(`.${styles.milestone}`);
      cards.forEach((card, idx) => {
        gsap.fromTo(
          card,
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 84%',
              toggleActions: 'play none none reverse',
            },
            delay: idx * 0.04,
          },
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  if (journeyMilestones.length === 0) return null;

  return (
    <section ref={sectionRef} id="journey" className={styles.section} aria-label="Career journey">
      <div className={styles.container}>
        <div className={styles.header}>
          <span className={styles.eyebrow}>06 / Journey</span>
          <span className={styles.handAccent}>agency days → marketing manager</span>
        </div>

        <h2 className={styles.title}>The Road So Far</h2>

        <div className={styles.timeline}>
          {/* Central winding hand-drawn SVG spine drawn on scroll */}
          <svg
            className={styles.spineSvg}
            viewBox="0 0 120 960"
            preserveAspectRatio="none"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M60 12 C 102 120, 18 220, 60 330 C 104 440, 16 550, 60 660 C 102 770, 22 860, 60 948"
              stroke="var(--line-strong)"
              strokeWidth="2"
              strokeDasharray="6 8"
            />
            <path
              ref={pathRef}
              d="M60 12 C 102 120, 18 220, 60 330 C 104 440, 16 550, 60 660 C 102 770, 22 860, 60 948"
              stroke="var(--accent)"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </svg>

          <div className={styles.items}>
            {journeyMilestones.map((step, i) => (
              <article
                key={step.id}
                className={`${styles.milestone} ${i % 2 === 1 ? styles.right : styles.left}`}
              >
                <div className={styles.dot} aria-hidden="true" />
                <div className={styles.card}>
                  <div className={styles.cardTop}>
                    <span className={styles.stepNum}>0{i + 1}</span>
                    <span className="placeholder-tag">{step.period}</span>
                  </div>
                  <h3>{step.stage}</h3>
                  <p className={styles.org}>{step.org}</p>
                  <p className={styles.summary}>{step.summary}</p>
                  <span className={styles.note}>{step.note}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
