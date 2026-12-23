'use client';

import { useEffect, useRef } from 'react';

export function useLenisVelocity(callback) {
  const cbRef = useRef(callback);

  useEffect(() => {
    cbRef.current = callback;
  });

  useEffect(() => {
    const handler = (event) => {
      cbRef.current(event.detail);
    };
    window.addEventListener('portfolio:lenis-scroll', handler);
    return () => window.removeEventListener('portfolio:lenis-scroll', handler);
  }, []);
}
