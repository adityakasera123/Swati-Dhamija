'use client';

import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { X, ArrowLeft, ArrowRight } from 'lucide-react';
import { EASE_OUT_EXPO } from '@/lib/motionConfig';
import styles from './CaseStudyModal.module.scss';

export function CaseStudyModal({ campaign, campaigns = [], onClose, onSelect }) {
  const isOpen = Boolean(campaign);
  const scrollAreaRef = useRef(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = 0;
    }
  }, [campaign?.id]);

  useEffect(() => {
    if (!isOpen) return undefined;
    window.__lenis?.stop?.();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && campaigns.length > 1) {
        const idx = campaigns.findIndex((c) => c.id === campaign.id);
        onSelect(campaigns[(idx + 1) % campaigns.length]);
      }
      if (e.key === 'ArrowLeft' && campaigns.length > 1) {
        const idx = campaigns.findIndex((c) => c.id === campaign.id);
        onSelect(campaigns[(idx - 1 + campaigns.length) % campaigns.length]);
      }
    };

    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      window.__lenis?.start?.();
    };
  }, [isOpen, campaign, campaigns, onClose, onSelect]);

  if (typeof document === 'undefined') return null;

  const currentIdx = campaign ? campaigns.findIndex((c) => c.id === campaign.id) : -1;
  const prevCampaign =
    currentIdx >= 0 ? campaigns[(currentIdx - 1 + campaigns.length) % campaigns.length] : null;
  const nextCampaign =
    currentIdx >= 0 ? campaigns[(currentIdx + 1) % campaigns.length] : null;

  return createPortal(
    <AnimatePresence>
      {isOpen && campaign && (
        <motion.div
          className={styles.backdrop}
          role="dialog"
          aria-modal="true"
          aria-label={`${campaign.title} case study`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={onClose}
        >
          <motion.article
            className={styles.drawer}
            initial={{ y: '8%', opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: '6%', opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
            onClick={(e) => e.stopPropagation()}
          >
            <header className={styles.drawerHeader}>
              <div className={styles.headerMeta}>
                <span className={styles.indexBadge}>{campaign.index}</span>
                <span className={styles.category}>{campaign.category}</span>
              </div>
              <button
                type="button"
                className={styles.closeBtn}
                onClick={onClose}
                aria-label="Close case study"
              >
                <span>Close</span>
                <X size={16} />
              </button>
            </header>

            <div ref={scrollAreaRef} className={styles.scrollArea} data-lenis-prevent>
              <div className={styles.heroFrame}>
                <img src={campaign.image} alt={campaign.title} />
              </div>

              <div className={styles.titleBlock}>
                <h2 className={styles.title}>{campaign.title}</h2>
                <p className={styles.summary}>{campaign.summary}</p>
              </div>

              <div className={styles.metaGrid}>
                <div>
                  <span className={styles.metaLabel}>Client</span>
                  <p>{campaign.client}</p>
                </div>
                <div>
                  <span className={styles.metaLabel}>Role</span>
                  <p>{campaign.role}</p>
                </div>
                <div>
                  <span className={styles.metaLabel}>Year</span>
                  <p>{campaign.year}</p>
                </div>
              </div>

              <div className={styles.narrative}>
                <section className={styles.chapter}>
                  <span className={styles.chapterLabel}>01 / Problem</span>
                  <p>{campaign.caseStudy.problem}</p>
                </section>
                <section className={styles.chapter}>
                  <span className={styles.chapterLabel}>02 / Idea</span>
                  <p>{campaign.caseStudy.idea}</p>
                </section>
                <section className={styles.chapter}>
                  <span className={styles.chapterLabel}>03 / Execution</span>
                  <p>{campaign.caseStudy.execution}</p>
                </section>
                <section className={`${styles.chapter} ${styles.resultChapter}`}>
                  <span className={styles.chapterLabel}>04 / Result</span>
                  <p>{campaign.caseStudy.result}</p>
                </section>
              </div>
            </div>

            {campaigns.length > 1 && (
              <footer className={styles.drawerFooter}>
                <button
                  type="button"
                  className={styles.navBtn}
                  onClick={() => onSelect(prevCampaign)}
                >
                  <ArrowLeft size={16} />
                  <span>Prev · {prevCampaign.index}</span>
                </button>
                <span className={styles.counter}>
                  {campaign.index} / {String(campaigns.length).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  className={styles.navBtn}
                  onClick={() => onSelect(nextCampaign)}
                >
                  <span>Next · {nextCampaign.index}</span>
                  <ArrowRight size={16} />
                </button>
              </footer>
            )}
          </motion.article>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
