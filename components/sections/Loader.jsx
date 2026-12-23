'use client';

import { useEffect, useRef, useState } from 'react';
import { siteConfig } from '@/data/content';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import styles from './Loader.module.scss';

function contrastCurve(lum) {
  const norm = lum / 255;
  if (norm < 0.025) return 0;
  return Math.min(1, Math.pow((norm - 0.02) / 0.88, 0.58));
}

export function Loader({ onComplete, onReveal }) {
  const reducedMotion = useReducedMotion();
  const canvasRef = useRef(null);
  const [percent, setPercent] = useState(0);
  const [phase, setPhase] = useState('gathering'); // 'gathering' | 'opening' | 'done'
  const finishedRef = useRef(false);

  const triggerExit = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    delete document.documentElement.dataset.loading;
    setPercent(100);
    setPhase('opening');
    if (onReveal) onReveal();
    setTimeout(() => {
      setPhase('done');
      window.__lenis?.start?.();
      document.body.style.overflow = '';
      if (onComplete) onComplete();
    }, 820);
  };

  useEffect(() => {
    if (reducedMotion) {
      delete document.documentElement.dataset.loading;
      if (onReveal) onReveal();
      if (onComplete) onComplete();
      return undefined;
    }

    document.documentElement.dataset.loading = 'true';
    window.__lenis?.stop?.();
    document.body.style.overflow = 'hidden';

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) {
      const t = setTimeout(triggerExit, 400);
      return () => clearTimeout(t);
    }

    let disposed = false;
    let rafId = null;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let dots = [];
    const duration = 2400;
    const holdDuration = 650;
    let startTime = null;
    let holdStartedAt = null;
    const pointer = { x: -9999, y: -9999, active: false };

    const onPointerMove = (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };
    const onPointerLeave = () => {
      pointer.active = false;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);

    function seedFallbackDots() {
      const palette = [
        [255, 90, 31],
        [200, 255, 61],
        [56, 189, 248],
        [244, 114, 182],
        [242, 239, 232],
      ];
      const next = [];
      for (let i = 0; i < 950; i++) {
        const angle = (i / 950) * Math.PI * 2;
        const rad = 110 + (i % 7) * 18;
        const col = palette[i % palette.length];
        next.push({
          sx: Math.random() * w,
          sy: Math.random() * h,
          tx: w * 0.5 + Math.cos(angle) * rad * 0.72,
          ty: h * 0.46 + Math.sin(angle) * rad,
          size: 2.0 + Math.random() * 1.8,
          delay: Math.random() * 0.25,
          r: col[0],
          g: col[1],
          b: col[2],
          phase: Math.random() * Math.PI * 2,
          intensity: 0.75,
        });
      }
      dots = next;
    }

    function seedFromImage(img) {
      const off = document.createElement('canvas');
      const imgAspect = img.naturalWidth / img.naturalHeight;
      const drawH = Math.min(h * 0.74, 620);
      const drawW = drawH * imgAspect;
      const ox = (w - drawW) * 0.5;
      const oy = (h - drawH) * 0.44;
      const step = w < 768 ? 6.5 : 5.2;
      const cols = Math.max(32, Math.floor(drawW / step));
      const rows = Math.max(36, Math.floor(drawH / step));
      off.width = cols;
      off.height = rows;
      const octx = off.getContext('2d', { willReadFrequently: true });
      if (!octx) {
        seedFallbackDots();
        return;
      }
      octx.clearRect(0, 0, cols, rows);
      octx.drawImage(img, 0, 0, cols, rows);
      const data = octx.getImageData(0, 0, cols, rows).data;

      const lumGrid = new Float32Array(cols * rows);
      for (let idx = 0; idx < cols * rows; idx++) {
        const i = idx * 4;
        lumGrid[idx] = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      }

      const cx = cols * 0.5;
      const next = [];

      for (let r = 0; r < rows; r++) {
        const yNorm = r / rows;
        const bottomFade = yNorm > 0.89 ? Math.max(0, 1 - (yNorm - 0.89) / 0.11) : 1;

        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          const lum = lumGrid[idx];
          const xDist = Math.abs(c - cx) / (cols * 0.5);

          let edge = 0;
          if (c > 0 && c < cols - 1 && r > 0 && r < rows - 1) {
            const gx = Math.abs(lumGrid[idx + 1] - lumGrid[idx - 1]);
            const gy = Math.abs(lumGrid[idx + cols] - lumGrid[idx - cols]);
            edge = Math.min(1, (gx + gy) / 135);
          }

          const maxRadius = yNorm < 0.56 ? 0.88 : 1.02;
          const edgeFade =
            xDist > maxRadius * 0.8
              ? Math.max(0, 1 - (xDist - maxRadius * 0.8) / (maxRadius * 0.26))
              : 1;

          const rawIntensity = contrastCurve(lum) * bottomFade * edgeFade;
          const intensity = Math.min(
            1,
            Math.max(rawIntensity, edge * 0.72 * bottomFade * edgeFade),
          );
          if (intensity < 0.09) continue;

          const hash = Math.sin(r * 127.1 + c * 311.7) * 43758.5453;
          const rand = hash - Math.floor(hash);
          if (intensity < 0.14 && rand > 0.55) continue;

          // Keep core face features crisp & recognizable; add vibrant color dots on rim/aura & glints
          let dr;
          let dg;
          let db;
          const isOuterRim = xDist > 0.34 || yNorm > 0.66;
          if (isOuterRim && (edge > 0.45 || rand > 0.72)) {
            if (rand > 0.84) {
              dr = 255;
              dg = 90;
              db = 31;
            } else if (rand > 0.77) {
              dr = 200;
              dg = 255;
              db = 61;
            } else {
              dr = 56;
              dg = 189;
              db = 248;
            }
          } else {
            // Warm silver-ivory portrait dots so face cutout reads clearly
            const base = Math.round(135 + intensity * 118);
            dr = Math.min(255, base + 6);
            dg = Math.min(255, base);
            db = Math.max(95, base - 10);
          }

          const edgeAngle = rand * Math.PI * 2;
          const spread = Math.max(w, h) * (0.45 + rand * 0.42);
          next.push({
            sx: w * 0.5 + Math.cos(edgeAngle) * spread,
            sy: h * 0.5 + Math.sin(edgeAngle) * spread,
            tx: ox + (c + 0.5) * (drawW / cols),
            ty: oy + (r + 0.5) * (drawH / rows),
            size: step * (0.32 + intensity * 0.56 + edge * 0.12),
            delay: rand * 0.26,
            r: dr,
            g: dg,
            b: db,
            phase: rand * Math.PI * 2,
            intensity,
          });
        }
      }
      dots = next.length > 150 ? next : [];
      if (dots.length === 0) seedFallbackDots();
    }

    const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);

    function frame(now) {
      if (disposed || finishedRef.current) return;
      if (startTime === null) startTime = now;

      const elapsed = now - startTime;
      const raw = Math.min(1, elapsed / duration);
      setPercent(Math.round(raw * 100));

      ctx.clearRect(0, 0, w, h);

      const tSec = now * 0.001;
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        const local = Math.max(0, Math.min(1, (raw - d.delay) / (1 - d.delay)));
        const k = easeOutQuart(local);
        const swirl = (1 - k) * 90;
        let x = d.sx + (d.tx - d.sx) * k + Math.sin(local * Math.PI * 1.3 + d.phase) * swirl * 0.24;
        let y = d.sy + (d.ty - d.sy) * k + Math.cos(local * Math.PI * 1.3 + d.phase) * swirl * 0.24;

        if (k > 0.92) {
          x += Math.sin(tSec * 2.0 + d.phase) * 0.7 * d.intensity;
          y += Math.cos(tSec * 1.7 + d.phase) * 0.7 * d.intensity;
        }
        if (pointer.active && k > 0.5) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 9000 && distSq > 1) {
            const dist = Math.sqrt(distSq);
            const push = (1 - dist / 95) * 24 * k;
            x += (dx / dist) * push;
            y += (dy / dist) * push;
          }
        }

        const alpha = 0.25 + k * (0.35 + d.intensity * 0.62);
        ctx.fillStyle = `rgba(${d.r}, ${d.g}, ${d.b}, ${Math.min(0.98, alpha).toFixed(2)})`;
        ctx.fillRect(x - d.size * 0.5, y - d.size * 0.5, d.size, d.size);
      }

      if (raw < 1) {
        rafId = requestAnimationFrame(frame);
      } else {
        if (holdStartedAt === null) holdStartedAt = now;
        if (now - holdStartedAt < holdDuration) {
          rafId = requestAnimationFrame(frame);
        } else if (!disposed) {
          triggerExit();
        }
      }
    }

    let started = false;
    const startAnimation = () => {
      if (started || disposed) return;
      started = true;
      startTime = performance.now();
      rafId = requestAnimationFrame(frame);
    };

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (disposed) return;
      seedFromImage(img);
      if (!started) {
        startAnimation();
      } else {
        startTime = performance.now();
        holdStartedAt = null;
      }
    };
    img.onerror = () => {
      if (disposed) return;
      seedFallbackDots();
      startAnimation();
    };
    img.src = siteConfig.portrait;

    const fallbackTimer = setTimeout(() => {
      if (!started && !disposed) {
        seedFallbackDots();
        startAnimation();
      }
    }, 900);

    return () => {
      disposed = true;
      clearTimeout(fallbackTimer);
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
      delete document.documentElement.dataset.loading;
      window.__lenis?.start?.();
      document.body.style.overflow = '';
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion]);

  if (reducedMotion || phase === 'done') return null;

  return (
    <div
      className={`${styles.loader} ${phase === 'opening' ? styles.opening : ''}`}
      role="status"
      aria-label="Loading Swati Dhamija portfolio"
    >
      <div className={styles.curtainTop} />
      <div className={styles.curtainBottom} />

      <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />

      <div className={styles.hud}>
        <div className={styles.hudTop}>
          <span className={styles.brandTag}>{siteConfig.name} · Portfolio</span>
          <button type="button" className={styles.skipBtn} onClick={triggerExit}>
            Skip intro
          </button>
        </div>

        <div className={styles.hudBottom}>
          <div className={styles.counterWrap}>
            <span className={styles.counter}>{String(percent).padStart(3, '0')}</span>
            <span className={styles.percentSign}>%</span>
          </div>
          <div className={styles.progressTrack} aria-hidden="true">
            <div className={styles.progressFill} style={{ transform: `scaleX(${percent / 100})` }} />
          </div>
        </div>
      </div>
    </div>
  );
}
