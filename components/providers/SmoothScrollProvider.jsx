'use client';

import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import { registerGsapPlugins, gsap, ScrollTrigger } from '@/lib/gsapConfig';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export function SmoothScrollProvider({ children }) {
  const reducedMotion = useReducedMotion();
  const lenisRef = useRef(null);

  useEffect(() => {
    registerGsapPlugins();
    ScrollTrigger.config({ ignoreMobileResize: true });

    if (reducedMotion) {
      window.__lenis = null;
      return undefined;
    }

    const lenis = new Lenis({
      lerp: 0.09,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.4,
    });

    lenisRef.current = lenis;
    window.__lenis = lenis;

    const handleScroll = (e) => {
      ScrollTrigger.update();
      window.dispatchEvent(
        new CustomEvent('portfolio:lenis-scroll', {
          detail: {
            scroll: e.scroll,
            velocity: e.velocity,
            direction: e.direction,
            progress: e.progress,
          },
        }),
      );
    };

    lenis.on('scroll', handleScroll);

    const tick = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const refreshTimer = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 250);

    return () => {
      clearTimeout(refreshTimer);
      gsap.ticker.remove(tick);
      lenis.off('scroll', handleScroll);
      lenis.destroy();
      lenisRef.current = null;
      window.__lenis = null;
    };
  }, [reducedMotion]);

  return children;
}
