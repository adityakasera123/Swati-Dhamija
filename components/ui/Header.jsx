'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { siteConfig, navigation, contactContent } from '@/data/content';
import { EASE_OUT_EXPO } from '@/lib/motionConfig';
import { MoodSwitch } from './MoodSwitch';
import styles from './Header.module.scss';

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (menuOpen) {
      wasOpenRef.current = true;
      window.__lenis?.stop?.();
      document.body.style.overflow = 'hidden';
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      window.__lenis?.start?.();
      document.body.style.overflow = '';
    }
    return () => {
      if (wasOpenRef.current) {
        document.body.style.overflow = '';
      }
    };
  }, [menuOpen]);

  const handleNavClick = (e, href) => {
    if (href.startsWith('#')) {
      e.preventDefault();
    }
    setMenuOpen(false);
    wasOpenRef.current = false;
    document.body.style.overflow = '';
    window.__lenis?.start?.();

    if (href.startsWith('#')) {
      const target = document.querySelector(href);
      if (target) {
        requestAnimationFrame(() => {
          if (window.__lenis) {
            window.__lenis.scrollTo(target, { offset: -24, duration: 1.15 });
          } else {
            target.scrollIntoView({ behavior: 'smooth' });
          }
        });
      }
    }
  };

  return (
    <>
      <header
        className={`${styles.header} ${scrolled ? styles.scrolled : ''} ${menuOpen ? styles.headerOpen : ''}`}
      >
        <a
          href="#top"
          className={styles.brand}
          onClick={(e) => handleNavClick(e, '#top')}
          aria-label={`${siteConfig.name} home`}
        >
          <span className={styles.mark} aria-hidden="true">
            {siteConfig.monogram}
          </span>
          <span className={styles.wordmark}>{siteConfig.name}</span>
        </a>

        <div className={styles.controls}>
          <MoodSwitch />
          <button
            type="button"
            className={styles.menuBtn}
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="site-menu"
          >
            <span>{menuOpen ? 'Close' : 'Menu'}</span>
            {menuOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="site-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            className={styles.overlay}
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
          >
            <div className={styles.overlayInner}>
              <nav className={styles.navList} aria-label="Main sections">
                {navigation.map((item, idx) => (
                  <motion.a
                    key={item.href}
                    href={item.href}
                    className={styles.navItem}
                    onClick={(e) => handleNavClick(e, item.href)}
                    initial={{ y: 36, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.08 + idx * 0.05, duration: 0.45, ease: EASE_OUT_EXPO }}
                  >
                    <span className={styles.navIndex}>0{idx + 1}</span>
                    <span className={styles.navLabel}>{item.label}</span>
                    <ArrowUpRight className={styles.navArrow} size={32} strokeWidth={1.6} />
                  </motion.a>
                ))}
              </nav>

              <div className={styles.overlayFooter}>
                <div>
                  <span className={styles.metaLabel}>Role</span>
                  <p>{siteConfig.role}</p>
                </div>
                <div>
                  <span className={styles.metaLabel}>Email</span>
                  <p>{contactContent.email}</p>
                </div>
                <div>
                  <span className={styles.metaLabel}>Location</span>
                  <p>{siteConfig.locationLabel} · {siteConfig.timezoneAbbr}</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
