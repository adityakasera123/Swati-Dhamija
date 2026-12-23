'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';

let registered = false;

export function registerGsapPlugins() {
  if (typeof window === 'undefined' || registered) return;
  gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin);
  registered = true;
}

export { gsap, ScrollTrigger, SplitText, DrawSVGPlugin };
