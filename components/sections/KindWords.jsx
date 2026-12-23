'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { testimonials } from '@/data/content';
import { SPRING_TACTILE } from '@/lib/motionConfig';
import styles from './KindWords.module.scss';

export function KindWords() {
  const [deck, setDeck] = useState(testimonials);

  if (testimonials.length === 0) return null;

  const rotateNext = () => {
    setDeck((prev) => [...prev.slice(1), prev[0]]);
  };

  const rotatePrev = () => {
    setDeck((prev) => [prev[prev.length - 1], ...prev.slice(0, -1)]);
  };

  const topCard = deck[0];
  const currentNum = testimonials.findIndex((t) => t.id === topCard.id) + 1;
  const progress = currentNum / testimonials.length;

  return (
    <section id="kind-words" className={styles.section} aria-label="Kind words">
      <div className={styles.container}>
        <div className={styles.layout}>
          <div className={styles.leftCol}>
            <span className={styles.eyebrow}>07 / Kind Words</span>
            <h2 className={styles.title}>
              What People <em>Say</em>
            </h2>
            <p className={styles.hint}>
              Drag or flick the top card off the stack — or use the arrows.
            </p>

            <div className={styles.progressWrap}>
              <div className={styles.progressBar}>
                <motion.div
                  className={styles.progressFill}
                  animate={{ scaleX: progress }}
                  transition={SPRING_TACTILE}
                />
              </div>
              <div className={styles.navRow}>
                <div className={styles.arrows}>
                  <button
                    type="button"
                    className={styles.arrowBtn}
                    onClick={rotatePrev}
                    aria-label="Previous testimonial"
                  >
                    <ArrowLeft size={16} />
                  </button>
                  <button
                    type="button"
                    className={styles.arrowBtn}
                    onClick={rotateNext}
                    aria-label="Next testimonial"
                  >
                    <ArrowRight size={16} />
                  </button>
                </div>
                <span className={styles.counter}>
                  {String(currentNum).padStart(2, '0')} /{' '}
                  {String(testimonials.length).padStart(2, '0')}
                </span>
              </div>
            </div>
          </div>

          <div className={styles.deckStage} data-cursor="Drag">
            <AnimatePresence initial={false}>
              {deck.slice(0, 4).reverse().map((card, revIdx, arr) => {
                const depth = arr.length - 1 - revIdx;
                const isTop = depth === 0;
                const tilt = depth === 0 ? 0 : depth % 2 === 1 ? -3.5 * depth : 3 * depth;

                return (
                  <motion.blockquote
                    key={card.id}
                    className={`${styles.card} ${isTop ? styles.cardTop : ''}`}
                    style={{ zIndex: arr.length - depth }}
                    initial={{ scale: 0.9, y: 24, opacity: 0, rotate: tilt }}
                    animate={{
                      scale: 1 - depth * 0.045,
                      y: depth * 12,
                      x: depth * 6,
                      rotate: tilt,
                      opacity: Math.max(0.35, 1 - depth * 0.18),
                    }}
                    exit={{ x: 260, opacity: 0, rotate: 14 }}
                    transition={SPRING_TACTILE}
                    drag={isTop ? true : false}
                    dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
                    dragElastic={0.75}
                    onDragEnd={(_, info) => {
                      if (Math.abs(info.offset.x) > 105 || Math.abs(info.velocity.x) > 480) {
                        rotateNext();
                      }
                    }}
                    whileDrag={{ rotate: 6, scale: 1.03, cursor: 'grabbing' }}
                  >
                    <div className={styles.cardHeader}>
                      <span className={styles.tag}>{card.tag}</span>
                      <span className={styles.quoteMark} aria-hidden="true">
                        &ldquo;
                      </span>
                    </div>
                    <p className={styles.quote}>{card.quote}</p>
                    <footer>
                      <strong>{card.author}</strong>
                      <span>{card.role}</span>
                    </footer>
                  </motion.blockquote>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
