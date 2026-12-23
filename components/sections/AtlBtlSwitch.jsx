'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { atlBtlContent } from '@/data/content';
import { EASE_OUT_EXPO, SPRING_TACTILE } from '@/lib/motionConfig';
import { DoodleSparkle } from '@/components/ui/Doodles';
import styles from './AtlBtlSwitch.module.scss';

export function AtlBtlSwitch() {
  const [view, setView] = useState('atl');

  useEffect(() => {
    atlBtlContent.btl.forEach((item) => {
      const img = new Image();
      img.src = item.image;
    });
  }, []);

  return (
    <section id="atl-btl" className={styles.section} aria-label="ATL and BTL work switch">
      <div className={styles.container}>
        <div className={styles.topRow}>
          <div>
            <span className={styles.eyebrow}>{atlBtlContent.label}</span>
            <h2 className={styles.title}>
              {atlBtlContent.title}{' '}
              <DoodleSparkle className={styles.titleSpark} />
            </h2>
            <p className={styles.subtitle}>{atlBtlContent.subtitle}</p>
          </div>

          <div className={styles.toggleShell} role="tablist" aria-label="Channel switcher">
            <button
              type="button"
              role="tab"
              aria-selected={view === 'atl'}
              className={`${styles.tabBtn} ${view === 'atl' ? styles.tabActive : ''}`}
              onClick={() => setView('atl')}
            >
              {view === 'atl' && (
                <motion.span
                  layoutId="atl-btl-pill"
                  className={styles.activePill}
                  transition={SPRING_TACTILE}
                />
              )}
              <span className={styles.tabLabel}>ATL · Billboard Wall</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={view === 'btl'}
              className={`${styles.tabBtn} ${view === 'btl' ? styles.tabActive : ''}`}
              onClick={() => setView('btl')}
            >
              {view === 'btl' && (
                <motion.span
                  layoutId="atl-btl-pill"
                  className={styles.activePill}
                  transition={SPRING_TACTILE}
                />
              )}
              <span className={styles.tabLabel}>BTL · On-Ground Collage</span>
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {view === 'atl' ? (
            <motion.div
              key="atl-panel"
              className={styles.billboardGrid}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
            >
              {atlBtlContent.atl.map((item, idx) => (
                <motion.article
                  key={item.id}
                  className={styles.billboardCard}
                  initial={{ opacity: 0, y: 28 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.06, duration: 0.5, ease: EASE_OUT_EXPO }}
                >
                  <img src={item.image} alt={item.title} />
                  <div className={styles.billboardOverlay}>
                    <span className={styles.billboardTag}>{item.tag}</span>
                    <h3>{item.title}</h3>
                    <p>{item.caption}</p>
                  </div>
                </motion.article>
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="btl-panel"
              className={styles.collageGrid}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
            >
              {atlBtlContent.btl.map((item, idx) => (
                <motion.article
                  key={item.id}
                  className={styles.collageCard}
                  style={{ backgroundColor: item.bg, '--tilt': item.tilt }}
                  initial={{ opacity: 0, y: 36, rotate: 0 }}
                  animate={{ opacity: 1, y: 0, rotate: item.tilt }}
                  whileHover={{ rotate: '0deg', y: -10, scale: 1.02 }}
                  transition={{ delay: idx * 0.07, duration: 0.5, ease: EASE_OUT_EXPO }}
                >
                  <p className={styles.collageNote}>
                    {item.strike ? (
                      <>
                        <s>{item.strike}</s>{' '}
                      </>
                    ) : null}
                    {item.note}
                  </p>
                  <div className={styles.collageMedia}>
                    <img src={item.image} alt={item.title} />
                  </div>
                  <div className={styles.collageFooter}>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </div>
                </motion.article>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
