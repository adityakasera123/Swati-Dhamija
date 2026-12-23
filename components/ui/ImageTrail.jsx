'use client';

import { useEffect, useRef, useState } from 'react';
import { trailImages } from '@/data/content';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import styles from './ImageTrail.module.scss';

/**
 * Interactive Visual Archive / Frame Strip placed between Journey and Kind Words.
 * Spawns frames at the cursor position both when moving the mouse inside the box
 * AND when scrolling while the cursor rests over the box.
 */
export function ImageTrail() {
  const zoneRef = useRef(null);
  const lastRef = useRef({ x: 0, y: 0, idx: 0, id: 0, scrollY: 0, lastScrollAt: 0 });
  const cursorRef = useRef({ x: -9999, y: -9999, hasMoved: false });
  const [items, setItems] = useState([]);
  const [frameNum, setFrameNum] = useState(0);

  const finePointer = useMediaQuery('(hover: hover) and (pointer: fine)', false);
  const reducedMotion = useReducedMotion();

  const spawnFrame = (x, y) => {
    const nextIdx = lastRef.current.idx % trailImages.length;
    const src = trailImages[nextIdx];
    const id = ++lastRef.current.id;
    const rot = (Math.random() - 0.5) * 14;
    lastRef.current.idx += 1;
    setFrameNum(nextIdx + 1);

    setItems((prev) => [...prev.slice(-8), { id, x, y, rot, src }]);

    setTimeout(() => {
      setItems((prev) => prev.filter((item) => item.id !== id));
    }, 950);
  };

  useEffect(() => {
    if (!finePointer || reducedMotion) return undefined;

    const onWinPointerMove = (e) => {
      cursorRef.current.x = e.clientX;
      cursorRef.current.y = e.clientY;
      cursorRef.current.hasMoved = true;
    };

    const onScroll = () => {
      const c = cursorRef.current;
      if (!c.hasMoved || !zoneRef.current) return;

      const rect = zoneRef.current.getBoundingClientRect();
      const inside =
        c.x >= rect.left &&
        c.x <= rect.right &&
        c.y >= rect.top &&
        c.y <= rect.bottom;
      if (!inside) return;

      const now = performance.now();
      const scrollDelta = Math.abs(window.scrollY - lastRef.current.scrollY);
      if (scrollDelta < 55 || now - lastRef.current.lastScrollAt < 120) return;

      lastRef.current.scrollY = window.scrollY;
      lastRef.current.lastScrollAt = now;
      spawnFrame(c.x - rect.left, c.y - rect.top);
    };

    window.addEventListener('pointermove', onWinPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('portfolio:lenis-scroll', onScroll);

    return () => {
      window.removeEventListener('pointermove', onWinPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('portfolio:lenis-scroll', onScroll);
    };
  }, [finePointer, reducedMotion]);

  const handleMove = (e) => {
    if (!finePointer || reducedMotion || !zoneRef.current) return;
    const rect = zoneRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const dist = Math.hypot(x - lastRef.current.x, y - lastRef.current.y);
    if (dist < 62) return;

    lastRef.current.x = x;
    lastRef.current.y = y;
    spawnFrame(x, y);
  };

  return (
    <section className={styles.section} aria-label="Interactive visual archive">
      <div className={styles.container}>
        <div className={styles.header}>
          <span className={styles.eyebrow}>Visual Archive · Frame Strip</span>
          <span className={styles.counter}>
            {frameNum > 0
              ? `Frame ${String(frameNum).padStart(2, '0')} / ${String(trailImages.length).padStart(2, '0')}`
              : `${String(trailImages.length).padStart(2, '0')} Frames`}
          </span>
        </div>

        <div
          ref={zoneRef}
          className={styles.zone}
          onPointerMove={handleMove}
          data-cursor="Trail"
        >
          <span className={`${styles.corner} ${styles.cornerTl}`} aria-hidden="true" />
          <span className={`${styles.corner} ${styles.cornerTr}`} aria-hidden="true" />
          <span className={`${styles.corner} ${styles.cornerBl}`} aria-hidden="true" />
          <span className={`${styles.corner} ${styles.cornerBr}`} aria-hidden="true" />

          <div className={styles.copy}>
            <span className={styles.kicker}>Interactive Frame Strip</span>
            <p className={styles.prompt}>
              {finePointer && !reducedMotion
                ? 'Sweep or scroll with your cursor over this frame to drop a trail.'
                : 'Campaign visual archive snapshots.'}
            </p>
          </div>

          {finePointer && !reducedMotion ? (
            <div className={styles.trailLayer} aria-hidden="true">
              {items.map((item) => (
                <img
                  key={item.id}
                  src={item.src}
                  alt=""
                  className={styles.trailImg}
                  style={{
                    left: item.x,
                    top: item.y,
                    '--rot': `${item.rot}deg`,
                  }}
                />
              ))}
            </div>
          ) : (
            <div className={styles.staticStrip} aria-hidden="true">
              {trailImages.slice(0, 4).map((src) => (
                <img key={src} src={src} alt="" />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
