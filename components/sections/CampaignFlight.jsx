'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { campaigns } from '@/data/content';
import { registerGsapPlugins, gsap, ScrollTrigger } from '@/lib/gsapConfig';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import styles from './CampaignFlight.module.scss';

const CampaignFlightCanvas = dynamic(
  () => import('@/components/three/CampaignFlightCanvas'),
  { ssr: false },
);

export function CampaignFlight({ onSelectCampaign }) {
  const runwayRef = useRef(null);
  const progressRef = useRef(0);
  const progressBarRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [hoveredCampaign, setHoveredCampaign] = useState(null);

  const isMobile = useMediaQuery('(max-width: 767px)', false);
  const reducedMotion = useReducedMotion();
  const use3D = !isMobile && !reducedMotion;

  // Preload campaign textures immediately on desktop so Selected Work is ready before scroll
  useEffect(() => {
    if (!use3D) return undefined;
    campaigns.forEach((camp) => {
      const img = new Image();
      img.src = camp.image;
    });
    return undefined;
  }, [use3D]);

  useEffect(() => {
    if (!use3D || !runwayRef.current || campaigns.length === 0) return undefined;
    registerGsapPlugins();

    const trigger = ScrollTrigger.create({
      trigger: runwayRef.current,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.4,
      onUpdate: (self) => {
        progressRef.current = self.progress;
        if (progressBarRef.current) {
          progressBarRef.current.style.transform = `scaleX(${self.progress})`;
        }
      },
    });

    return () => trigger.kill();
  }, [use3D]);

  if (campaigns.length === 0) return null;

  const current = hoveredCampaign || campaigns[activeIdx] || campaigns[0];

  const jumpToCampaign = (idx) => {
    if (!runwayRef.current || campaigns.length < 2) return;
    const rect = runwayRef.current.getBoundingClientRect();
    const top = window.scrollY + rect.top;
    const scrollable = runwayRef.current.offsetHeight - window.innerHeight;
    const targetY = top + (idx / (campaigns.length - 1)) * scrollable;
    if (window.__lenis) {
      window.__lenis.scrollTo(targetY, { duration: 1.1 });
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  };

  return (
    <section
      id="campaigns"
      className={styles.section}
      aria-label="Campaign flight showcase"
    >
      {/* Desktop: pinned 3D scroll runway */}
      {use3D ? (
        <div
          ref={runwayRef}
          className={styles.runway}
          style={{ height: `${Math.max(260, campaigns.length * 60)}vh` }}
        >
          <div className={styles.stickyStage}>
            <div className={styles.stageHeader}>
              <div>
                <span className={styles.eyebrow}>03 / Campaign Flight</span>
                <h2 className={styles.stageTitle}>Selected Work</h2>
              </div>
              <span className={styles.scrollHint}>Scroll to fly · Click any poster</span>
            </div>

            <div className={styles.canvasWrap} data-cursor="View">
              <CampaignFlightCanvas
                campaigns={campaigns}
                progressRef={progressRef}
                activeIdx={activeIdx}
                onActiveChange={setActiveIdx}
                onSelect={onSelectCampaign}
                onHover={setHoveredCampaign}
              />
            </div>

            <div className={styles.hud}>
              <div className={styles.activeInfo}>
                <span className={styles.counter}>
                  {current.index} / {String(campaigns.length).padStart(2, '0')}
                </span>
                <div className={styles.activeText}>
                  <span className={styles.activeCat}>{current.category}</span>
                  <h3>{current.title}</h3>
                </div>
              </div>

              <div className={styles.hudRight}>
                <div className={styles.stepControls}>
                  <button
                    type="button"
                    className={styles.stepBtn}
                    onClick={() => jumpToCampaign(Math.max(0, activeIdx - 1))}
                    disabled={activeIdx === 0}
                    aria-label="Previous campaign"
                  >
                    <ArrowLeft size={14} />
                  </button>
                  <div className={styles.jumpChips} role="tablist" aria-label="Jump to campaign">
                    {campaigns.map((camp, idx) => (
                      <button
                        key={camp.id}
                        type="button"
                        className={`${styles.chip} ${idx === activeIdx ? styles.chipActive : ''}`}
                        onClick={() => jumpToCampaign(idx)}
                        aria-label={`Fly to ${camp.title}`}
                      >
                        {camp.index}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    className={styles.stepBtn}
                    onClick={() => jumpToCampaign(Math.min(campaigns.length - 1, activeIdx + 1))}
                    disabled={activeIdx === campaigns.length - 1}
                    aria-label="Next campaign"
                  >
                    <ArrowRight size={14} />
                  </button>
                </div>
                <button
                  type="button"
                  className={styles.openBtn}
                  onClick={() => onSelectCampaign?.(current)}
                  data-cursor="View"
                >
                  <span>Open case study</span>
                  <ArrowUpRight size={15} />
                </button>
              </div>
            </div>

            <div className={styles.progressBar} aria-hidden="true">
              <div
                ref={progressBarRef}
                className={styles.progressFill}
                style={{ transform: 'scaleX(0)' }}
              />
            </div>
          </div>
        </div>
      ) : (
        /* Mobile & reduced-motion: tactile swipe gallery */
        <div className={styles.mobileWrap}>
          <div className={styles.container}>
            <span className={styles.eyebrow}>03 / Campaign Flight</span>
            <h2 className={styles.mobileTitle}>Selected Work</h2>
            <p className={styles.mobileHint}>Swipe cards · Tap to open case study</p>
          </div>
          <div className={styles.swipeTrack}>
            {campaigns.map((camp) => (
              <article
                key={camp.id}
                className={styles.swipeCard}
                onClick={() => onSelectCampaign?.(camp)}
              >
                <div className={styles.swipeMedia}>
                  <img src={camp.image} alt={camp.title} />
                  <span className={styles.swipeBadge}>{camp.index}</span>
                </div>
                <div className={styles.swipeBody}>
                  <span className={styles.activeCat}>{camp.category}</span>
                  <h3>{camp.title}</h3>
                  <p>{camp.summary}</p>
                  <button
                    type="button"
                    className={styles.swipeCta}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectCampaign?.(camp);
                    }}
                  >
                    Read case study <ArrowUpRight size={14} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
