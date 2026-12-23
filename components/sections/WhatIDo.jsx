'use client';

import { useEffect, useRef, useState } from 'react';
import { services } from '@/data/content';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import styles from './WhatIDo.module.scss';

function RollTitle({ text }) {
  return (
    <span className={styles.rollWord} aria-label={text}>
      {text.split('').map((char, idx) => (
        <span
          key={`${char}-${idx}`}
          className={styles.rollChar}
          style={{ '--char-i': idx }}
          aria-hidden="true"
        >
          <span className={styles.charFront}>{char === ' ' ? '\u00A0' : char}</span>
          <span className={styles.charBack}>{char === ' ' ? '\u00A0' : char}</span>
        </span>
      ))}
    </span>
  );
}

export function WhatIDo() {
  const sectionRef = useRef(null);
  const listRef = useRef(null);
  const previewRef = useRef(null);
  const [activeService, setActiveService] = useState(null);
  const finePointer = useMediaQuery('(hover: hover) and (pointer: fine)', false);
  const reducedMotion = useReducedMotion();

  const targetRef = useRef({ x: 0, y: 0, lastX: 0, rot: 0 });
  const posRef = useRef({ x: 0, y: 0, rot: 0 });
  const clientPointerRef = useRef({ x: -9999, y: -9999, hasMoved: false });
  const isVisibleRef = useRef(false);

  useEffect(() => {
    isVisibleRef.current = Boolean(activeService);
  }, [activeService]);

  useEffect(() => {
    if (!finePointer || reducedMotion) return undefined;
    let rafId = null;
    let lastTime = performance.now();

    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const damp = 1 - Math.exp(-10 * dt);

      const t = targetRef.current;
      const p = posRef.current;
      p.x += (t.x - p.x) * damp;
      p.y += (t.y - p.y) * damp;
      p.rot += (t.rot - p.rot) * damp;
      t.rot *= Math.pow(0.05, dt);

      if (previewRef.current) {
        previewRef.current.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) rotate(${p.rot}deg)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [finePointer, reducedMotion]);

  // Keep preview synced to stationary cursor while scrolling through rows,
  // and clear it cleanly when leaving the list (e.g. entering ImageTrail box).
  useEffect(() => {
    if (!finePointer) return undefined;

    const syncAtPointer = () => {
      const cp = clientPointerRef.current;
      if (!cp.hasMoved || !sectionRef.current || !listRef.current) return;

      const hit = document
        .elementFromPoint(cp.x, cp.y)
        ?.closest?.('[data-service-id]');

      if (hit && listRef.current.contains(hit)) {
        const id = hit.getAttribute('data-service-id');
        const matched = services.find((s) => s.id === id) || null;
        const rect = sectionRef.current.getBoundingClientRect();
        const nx = cp.x - rect.left;
        const ny = cp.y - rect.top;

        if (!isVisibleRef.current) {
          posRef.current.x = nx;
          posRef.current.y = ny;
        }
        targetRef.current.x = nx;
        targetRef.current.y = ny;
        targetRef.current.lastX = nx;
        setActiveService((prev) => (prev?.id === matched?.id ? prev : matched));
      } else {
        setActiveService((prev) => (prev === null ? null : null));
      }
    };

    const onWinPointerMove = (e) => {
      clientPointerRef.current.x = e.clientX;
      clientPointerRef.current.y = e.clientY;
      clientPointerRef.current.hasMoved = true;
    };

    window.addEventListener('pointermove', onWinPointerMove, { passive: true });
    window.addEventListener('scroll', syncAtPointer, { passive: true });
    window.addEventListener('portfolio:lenis-scroll', syncAtPointer);

    return () => {
      window.removeEventListener('pointermove', onWinPointerMove);
      window.removeEventListener('scroll', syncAtPointer);
      window.removeEventListener('portfolio:lenis-scroll', syncAtPointer);
    };
  }, [finePointer]);

  const handleListPointerMove = (e) => {
    if (!finePointer || !sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    const nx = e.clientX - rect.left;
    const ny = e.clientY - rect.top;
    const dx = nx - targetRef.current.lastX;

    if (!isVisibleRef.current) {
      posRef.current.x = nx;
      posRef.current.y = ny;
    }

    targetRef.current.x = nx;
    targetRef.current.y = ny;
    targetRef.current.rot = Math.max(-10, Math.min(10, dx * 0.45));
    targetRef.current.lastX = nx;
  };

  const handleRowEnter = (service, e) => {
    if (finePointer && sectionRef.current && !isVisibleRef.current) {
      const rect = sectionRef.current.getBoundingClientRect();
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;
      posRef.current.x = nx;
      posRef.current.y = ny;
      targetRef.current.x = nx;
      targetRef.current.y = ny;
      targetRef.current.lastX = nx;
    }
    setActiveService(service);
  };

  return (
    <section
      ref={sectionRef}
      id="what-i-do"
      className={styles.services}
      aria-label="What I do"
    >
      <div className={styles.container}>
        <div className={styles.header}>
          <span className={styles.eyebrow}>02 / What I Do</span>
          <span className={styles.handAccent}>hover a discipline to roll</span>
        </div>

        <div
          ref={listRef}
          className={styles.list}
          onPointerMove={handleListPointerMove}
          onPointerLeave={() => setActiveService(null)}
        >
          {services.map((service) => (
            <article
              key={service.id}
              data-service-id={service.id}
              className={`${styles.row} ${activeService?.id === service.id ? styles.rowActive : ''}`}
              onPointerEnter={(e) => handleRowEnter(service, e)}
              onFocus={() => setActiveService(service)}
              tabIndex={0}
              data-cursor="View"
            >
              <span className={styles.num}>{service.number}</span>

              <div className={styles.main}>
                <h2 className={styles.title}>
                  <RollTitle text={service.title} />
                </h2>
                <p className={styles.summary}>{service.summary}</p>
              </div>

              <div className={styles.aside}>
                <span className={styles.accentNote}>{service.accentNote}</span>
                <div className={styles.deliverables}>
                  {service.deliverables.map((item) => (
                    <span key={item} className="placeholder-tag">
                      {item}
                    </span>
                  ))}
                </div>
                <img src={service.image} alt="" className={styles.mobileThumb} />
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Floating cursor-following editorial image card (desktop fine pointer only) */}
      {finePointer && (
        <div
          ref={previewRef}
          className={`${styles.floatingPreview} ${activeService ? styles.previewVisible : ''}`}
          aria-hidden="true"
        >
          {services.map((s) => (
            <img
              key={s.id}
              src={s.image}
              alt=""
              className={activeService?.id === s.id ? styles.imgActive : ''}
            />
          ))}
          <span className={styles.previewTag}>{activeService?.accentNote}</span>
        </div>
      )}
    </section>
  );
}
