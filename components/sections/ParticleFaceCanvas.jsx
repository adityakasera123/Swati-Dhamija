'use client';

import { useEffect, useRef } from 'react';
import { useTheme } from '@/components/providers/ThemeProvider';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useMediaQuery } from '@/hooks/useMediaQuery';

/**
 * Samples an image into high-contrast luminosity-driven particles.
 * Renders as luminous micro-tiles/dots in Night mode and rich halftone
 * ink dots in Day mode, with spring-back cursor repulsion physics.
 */
export function ParticleFaceCanvas({ src = '/face.png', className = '', onReady }) {
  const canvasRef = useRef(null);
  const { theme } = useTheme();
  const themeRef = useRef(theme);
  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  const reducedMotion = useReducedMotion();
  const isMobile = useMediaQuery('(max-width: 767px)', false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return undefined;

    let disposed = false;
    let rafId = null;
    let inView = true;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles = [];
    let imgLoaded = null;

    const pointer = {
      x: -9999,
      y: -9999,
      vx: 0,
      vy: 0,
      active: false,
      radius: isMobile ? 76 : 118,
    };

    let burst = 0; // Tap ripple energy for mobile

    function contrastCurve(lum) {
      // Generous gamma lift so midtone hair, cheeks, lips & blazer lapels read crisply
      const norm = lum / 255;
      if (norm < 0.022) return 0;
      return Math.min(1, Math.pow((norm - 0.016) / 0.9, 0.56));
    }

    function buildParticles() {
      if (!imgLoaded || width === 0 || height === 0) return;

      const off = document.createElement('canvas');
      const imgAspect = imgLoaded.naturalWidth / imgLoaded.naturalHeight;
      const canvasAspect = width / height;

      // Crop tight into head & shoulders while keeping generous crown breathing room
      let drawH = height * (isMobile ? 0.96 : 1.09);
      let drawW = drawH * imgAspect;
      if (drawW > width * 1.02) {
        drawW = width * 1.02;
        drawH = drawW / imgAspect;
      }

      const offsetX = (width - drawW) * 0.5;
      const offsetY = height - drawH + (isMobile ? 12 : 34);

      // Denser micro-mosaic grid for unmistakable facial recognition
      const step = isMobile ? 6.0 : Math.max(4.0, Math.min(5.2, drawW / 128));
      const cols = Math.max(28, Math.floor(drawW / step));
      const rows = Math.max(32, Math.floor(drawH / step));

      off.width = cols;
      off.height = rows;
      const octx = off.getContext('2d', { willReadFrequently: true });
      if (!octx) return;

      octx.clearRect(0, 0, cols, rows);
      octx.drawImage(imgLoaded, 0, 0, cols, rows);
      const data = octx.getImageData(0, 0, cols, rows).data;

      // Precompute grayscale grid for local edge-magnitude sharpening
      const lumGrid = new Float32Array(cols * rows);
      for (let idx = 0; idx < cols * rows; idx++) {
        const i = idx * 4;
        lumGrid[idx] = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      }

      const nextParticles = [];
      const cx = cols * 0.5;

      for (let r = 0; r < rows; r++) {
        const yNorm = r / rows;
        const bottomFade = yNorm > 0.89 ? Math.max(0, 1 - (yNorm - 0.89) / 0.11) : 1;

        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          const lum = lumGrid[idx];
          const xDist = Math.abs(c - cx) / (cols * 0.5);

          // Local gradient highlights eyes, brows, smile, hair rim & blazer lapel lines
          let edge = 0;
          if (c > 0 && c < cols - 1 && r > 0 && r < rows - 1) {
            const gx = Math.abs(lumGrid[idx + 1] - lumGrid[idx - 1]);
            const gy = Math.abs(lumGrid[idx + cols] - lumGrid[idx - cols]);
            edge = Math.min(1, (gx + gy) / 140);
          }

          // Smooth silhouette envelope so studio edges fade cleanly without clipping hair/shoulders
          const maxRadius = yNorm < 0.56 ? 0.88 : 1.02;
          const edgeFade = xDist > maxRadius * 0.8 ? Math.max(0, 1 - (xDist - maxRadius * 0.8) / (maxRadius * 0.26)) : 1;

          // Lift intensity with edge sharpness (preserves sculpted likeness!)
          const rawIntensity = contrastCurve(lum) * bottomFade * edgeFade;
          const intensity = Math.min(1, Math.max(rawIntensity, edge * 0.72 * bottomFade * edgeFade));
          if (intensity < 0.085) continue;

          // Deterministic hash
          const hash = Math.sin(r * 127.1 + c * 311.7) * 43758.5453;
          const rand = hash - Math.floor(hash);

          // Skip only very faint stray dust outside the subject
          if (intensity < 0.14 && rand > 0.55) continue;

          const hx = offsetX + (c + 0.5) * (drawW / cols);
          const hy = offsetY + (r + 0.5) * (drawH / rows);

          // Rare signature accent glints — keep eyes, nose & smile crystal clear
          let tint = 'base';
          if (xDist > 0.30 && intensity > 0.72 && rand > 0.91) {
            tint = 'orange';
          } else if (xDist > 0.36 && edge > 0.5 && rand > 0.90) {
            tint = 'orange';
          } else if (xDist > 0.34 && intensity > 0.80 && rand < 0.025) {
            tint = 'lime';
          }

          nextParticles.push({
            hx,
            hy,
            x: hx,
            y: hy,
            vx: 0,
            vy: 0,
            intensity,
            edge,
            size: step * (0.28 + intensity * 0.64 + edge * 0.12),
            phase: rand * Math.PI * 2,
            tint,
            energy: 0,
            isTile: !isMobile && rand > 0.28,
          });
        }
      }

      particles = nextParticles;
      if (canvasAspect > 0 && onReady) onReady(particles.length);
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildParticles();
      if (reducedMotion) renderFrame(0);
    }

    function renderFrame(timeSec) {
      ctx.clearRect(0, 0, width, height);
      const isLight = themeRef.current === 'light';
      const pr = pointer.radius;
      const prSq = pr * pr;
      const px = pointer.x;
      const py = pointer.y;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (!reducedMotion) {
          // Subtle ambient breathing drift
          const breatheX = Math.sin(timeSec * 0.95 + p.phase) * 0.75 * p.intensity;
          const breatheY = Math.cos(timeSec * 0.8 + p.phase * 1.3) * 0.85 * p.intensity;
          const tx = p.hx + breatheX;
          const ty = p.hy + breatheY;

          // Cursor push-away repulsion
          if (pointer.active || burst > 0.01) {
            const dx = p.x - px;
            const dy = p.y - py;
            const distSq = dx * dx + dy * dy;
            const activeRadiusSq = burst > 0.01 ? prSq * (1.2 + burst * 0.9) : prSq;

            if (distSq < activeRadiusSq && distSq > 0.01) {
              const dist = Math.sqrt(distSq);
              const activeR = Math.sqrt(activeRadiusSq);
              const force = (1 - dist / activeR);
              const strength = force * force * (isMobile ? 16 : 22) + burst * force * 8;
              p.vx += (dx / dist) * strength + pointer.vx * force * 0.14;
              p.vy += (dy / dist) * strength + pointer.vy * force * 0.14;
              p.energy = Math.min(1, p.energy + force * 0.45);
            }
          }

          // Spring back to home coordinate
          p.vx += (tx - p.x) * 0.085;
          p.vy += (ty - p.y) * 0.085;
          p.vx *= 0.77;
          p.vy *= 0.77;
          p.x += p.vx;
          p.y += p.vy;
          p.energy *= 0.92;
        }

        // Dynamic ink color — crisp Night silver-bone vs Day obsidian halftone
        const e = p.energy;
        let fill;
        if (e > 0.18) {
          fill = `rgba(255, 90, 31, ${Math.min(1, 0.55 + e * 0.45)})`;
        } else if (p.tint === 'orange') {
          fill = `rgba(255, 90, 31, ${isLight ? 0.78 + p.intensity * 0.2 : 0.7 + p.intensity * 0.3})`;
        } else if (p.tint === 'lime') {
          fill = isLight
            ? `rgba(18, 18, 20, ${0.82})`
            : `rgba(200, 255, 61, ${0.85})`;
        } else if (isLight) {
          const alpha = Math.min(0.96, 0.28 + p.intensity * 0.7);
          fill = `rgba(18, 18, 20, ${alpha.toFixed(3)})`;
        } else {
          const lumByte = Math.round(118 + p.intensity * 134);
          const alpha = Math.min(0.99, 0.30 + p.intensity * 0.70);
          fill = `rgba(${lumByte}, ${Math.max(112, lumByte - 3)}, ${Math.max(106, lumByte - 9)}, ${alpha.toFixed(3)})`;
        }

        ctx.fillStyle = fill;
        const s = p.size * (1 + e * 0.38);

        if (p.isTile) {
          ctx.fillRect(p.x - s * 0.5, p.y - s * 0.5, s, s);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(0.75, s * 0.52), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      pointer.vx *= 0.8;
      pointer.vy *= 0.8;
      burst *= 0.9;
    }

    function loop(now) {
      if (disposed) return;
      if (inView) {
        renderFrame(now * 0.001);
      }
      if (!reducedMotion) {
        rafId = requestAnimationFrame(loop);
      }
    }

    const onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;
      if (nx < -60 || nx > rect.width + 60 || ny < -60 || ny > rect.height + 60) {
        pointer.active = false;
        return;
      }
      if (pointer.active) {
        pointer.vx = Math.max(-24, Math.min(24, (nx - pointer.x) * 0.65));
        pointer.vy = Math.max(-24, Math.min(24, (ny - pointer.y) * 0.65));
      }
      pointer.x = nx;
      pointer.y = ny;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onPointerDown = (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
      burst = 1.0;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);
    canvas.addEventListener('pointerdown', onPointerDown, { passive: true });

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    io.observe(canvas);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (disposed) return;
      imgLoaded = img;
      resize();
      if (!reducedMotion) {
        rafId = requestAnimationFrame(loop);
      }
    };
    img.src = src;

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
      canvas.removeEventListener('pointerdown', onPointerDown);
    };
  }, [src, isMobile, reducedMotion, onReady]);

  // Trigger a redraw when theme toggles under reducedMotion
  useEffect(() => {
    if (!reducedMotion) return;
    const canvas = canvasRef.current;
    if (canvas) {
      window.dispatchEvent(new Event('resize'));
    }
  }, [theme, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      aria-label="Interactive particle portrait of Swati Dhamija"
      role="img"
    />
  );
}
