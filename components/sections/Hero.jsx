'use client';

import { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { ArrowDown } from 'lucide-react';
import { siteConfig, heroContent } from '@/data/content';
import { EASE_OUT_EXPO } from '@/lib/motionConfig';
import { registerGsapPlugins, gsap } from '@/lib/gsapConfig';
import { DoodleArrow, DoodleStar } from '@/components/ui/Doodles';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { ParticleFaceCanvas } from './ParticleFaceCanvas';
import styles from './Hero.module.scss';

function AnimatedWord({ text, className, baseDelay = 0, reveal, reducedMotion }) {
  return (
    <span className={className}>
      {text.split('').map((char, idx) => (
        <span key={`${char}-${idx}`} className={styles.charMask}>
          <motion.span
            className={styles.charInner}
            initial={reducedMotion ? false : { y: '115%', opacity: 0, rotateZ: 4 }}
            animate={
              reducedMotion || reveal
                ? { y: '0%', opacity: 1, rotateZ: 0 }
                : { y: '115%', opacity: 0, rotateZ: 4 }
            }
            transition={{
              duration: 0.78,
              delay: baseDelay + idx * 0.042,
              ease: EASE_OUT_EXPO,
            }}
          >
            {char === ' ' ? '\u00A0' : char}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

export function Hero({ reveal = false }) {
  const isTouch = useMediaQuery('(hover: none), (pointer: coarse)', false);
  const finePointer = useMediaQuery('(hover: hover) and (pointer: fine)', false);
  const reducedMotion = useReducedMotion();
  const ringRef = useRef(null);
  const noteRef = useRef(null);
  const linesRef = useRef(null);
  const arrowWrapRef = useRef(null);

  useEffect(() => {
    if (reducedMotion || !reveal || !arrowWrapRef.current) return undefined;
    registerGsapPlugins();
    const paths = arrowWrapRef.current.querySelectorAll('[data-draw]');
    if (!paths.length) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        paths,
        { drawSVG: '0%' },
        {
          drawSVG: '100%',
          duration: 0.75,
          stagger: 0.22,
          delay: 0.55,
          ease: 'power2.out',
        },
      );
    }, arrowWrapRef);

    return () => ctx.revert();
  }, [reveal, reducedMotion]);

  useEffect(() => {
    if (!finePointer || reducedMotion) return undefined;
    const pointer = { tx: 0, ty: 0, x: 0, y: 0 };

    const onMove = (e) => {
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    let rafId = null;
    let lastTime = performance.now();

    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const damp = 1 - Math.exp(-6 * dt);

      pointer.x += (pointer.tx - pointer.x) * damp;
      pointer.y += (pointer.ty - pointer.y) * damp;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${(pointer.x * 16).toFixed(2)}px, ${(pointer.y * 14).toFixed(2)}px, 0)`;
      }
      if (noteRef.current) {
        noteRef.current.style.transform = `translate3d(${(-pointer.x * 12).toFixed(2)}px, ${(-pointer.y * 10).toFixed(2)}px, 0)`;
      }
      if (linesRef.current) {
        linesRef.current.style.transform = `translate3d(${(pointer.x * -8).toFixed(2)}px, ${(pointer.y * -6).toFixed(2)}px, 0)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
    };
  }, [finePointer, reducedMotion]);

  const handleScrollToWork = (e) => {
    e.preventDefault();
    const target = document.querySelector(heroContent.ctaHref);
    if (!target) return;
    if (window.__lenis) {
      window.__lenis.scrollTo(target, { offset: -24 });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className={styles.hero} aria-label="Hero">
      {/* Subtle hand-drawn signature swooshes behind the particle portrait */}
      <svg
        ref={linesRef}
        className={styles.signatureLines}
        viewBox="0 0 1440 860"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <path
          d="M-40 640 C 260 520, 480 280, 920 180 C 1180 120, 1340 240, 1480 120"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        <path
          d="M120 790 C 320 620, 340 160, 410 40"
          stroke="currentColor"
          strokeWidth="1.1"
        />
        <path
          d="M940 210 C 1020 420, 1180 430, 1290 250 C 1340 170, 1410 190, 1460 150"
          stroke="currentColor"
          strokeWidth="1.2"
        />
      </svg>

      <div className={styles.heroMetaTop}>
        <span className={styles.eyebrow}>{heroContent.eyebrow}</span>
        <span className={styles.metaCue}>
          {isTouch ? 'Tap portrait to scatter' : 'Move cursor through portrait'}
        </span>
      </div>

      <div className={styles.heroStage}>
        <h1 className={styles.heroName} aria-label={siteConfig.name}>
          <AnimatedWord
            text={siteConfig.firstName}
            className={styles.heroFirst}
            baseDelay={0.18}
            reveal={reveal}
            reducedMotion={reducedMotion}
          />
          <AnimatedWord
            text={siteConfig.lastName}
            className={styles.heroLast}
            baseDelay={0.34}
            reveal={reveal}
            reducedMotion={reducedMotion}
          />
        </h1>

        <div className={styles.particleLayer}>
          <ParticleFaceCanvas src={siteConfig.portrait} className={styles.particleCanvas} />
        </div>

        <motion.div
          ref={ringRef}
          className={styles.heroRingWrap}
          aria-hidden="true"
          initial={reducedMotion ? false : { scale: 0.6, opacity: 0 }}
          animate={
            reducedMotion || reveal
              ? { scale: 1, opacity: 1 }
              : { scale: 0.6, opacity: 0 }
          }
          transition={{ duration: 0.85, delay: 0.45, ease: EASE_OUT_EXPO }}
        >
          <svg viewBox="0 0 220 220" className={styles.heroRing}>
            <defs>
              <path
                id="hero-role-circle"
                d="M 110, 110 m -84, 0 a 84,84 0 1,1 168,0 a 84,84 0 1,1 -168,0"
              />
            </defs>
            <text>
              <textPath href="#hero-role-circle" startOffset="0%">
                {siteConfig.ringText}
              </textPath>
            </text>
          </svg>
          <DoodleStar className={styles.ringStar} />
        </motion.div>

        <div ref={noteRef} className={styles.heroNote}>
          <motion.p
            initial={reducedMotion ? false : { opacity: 0, y: 18, scale: 0.9, rotate: -10 }}
            animate={
              reducedMotion || reveal
                ? { opacity: 1, y: 0, scale: 1, rotate: -5 }
                : { opacity: 0, y: 18, scale: 0.9, rotate: -10 }
            }
            transition={{ duration: 0.72, delay: 0.48, ease: EASE_OUT_EXPO }}
          >
            {heroContent.handNote}
          </motion.p>
          <motion.div
            ref={arrowWrapRef}
            className={styles.heroArrowWrap}
            initial={reducedMotion ? false : { opacity: 0, y: 6 }}
            animate={
              reducedMotion || reveal
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 6 }
            }
            transition={{ duration: 0.5, delay: 0.52, ease: EASE_OUT_EXPO }}
          >
            <DoodleArrow className={styles.heroArrow} />
          </motion.div>
        </div>
      </div>

      <motion.div
        className={styles.heroFooter}
        initial={reducedMotion ? false : { opacity: 0, y: 22 }}
        animate={
          reducedMotion || reveal
            ? { opacity: 1, y: 0 }
            : { opacity: 0, y: 22 }
        }
        transition={{ duration: 0.75, delay: 0.5, ease: EASE_OUT_EXPO }}
      >
        <p className={styles.heroTagline}>{siteConfig.tagline}</p>
        <a
          href={heroContent.ctaHref}
          className={styles.heroCta}
          onClick={handleScrollToWork}
          data-cursor="View"
        >
          <span>{heroContent.ctaLabel}</span>
          <ArrowDown size={16} />
        </a>
      </motion.div>
    </section>
  );
}
