'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Copy, Check } from 'lucide-react';
import { siteConfig, contactContent } from '@/data/content';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { DoodleUnderline, DoodleStar } from '@/components/ui/Doodles';
import { registerGsapPlugins, gsap } from '@/lib/gsapConfig';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import styles from './Contact.module.scss';

function LiveLocalClock() {
  const [time, setTime] = useState('--:--:--');

  useEffect(() => {
    const format = () => {
      try {
        setTime(
          new Intl.DateTimeFormat('en-IN', {
            timeZone: siteConfig.timezone,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false,
          }).format(new Date()),
        );
      } catch {
        setTime('--:--:--');
      }
    };
    format();
    const id = setInterval(format, 1000);
    return () => clearInterval(id);
  }, []);

  return <span className={styles.clockValue}>{time}</span>;
}

export function Contact() {
  const [copied, setCopied] = useState(false);
  const sectionRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return undefined;
    registerGsapPlugins();

    const ctx = gsap.context(() => {
      const path = sectionRef.current.querySelector('[data-draw]');
      if (path) {
        gsap.fromTo(
          path,
          { drawSVG: '0%' },
          {
            drawSVG: '100%',
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 78%',
              end: 'top 38%',
              scrub: 0.6,
            },
          },
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(contactContent.email).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <footer ref={sectionRef} id="contact" className={styles.contact} aria-label="Contact">
      <div className={styles.container}>
        <div className={styles.topRow}>
          <span className={styles.eyebrow}>{contactContent.eyebrow}</span>
          <span className={styles.availabilityPill}>
            <span className={styles.availDot} />
            {siteConfig.availability.status}
          </span>
        </div>

        <div className={styles.heroRow}>
          <div className={styles.headlineWrap}>
            <h2 className={styles.headline}>{contactContent.headline}</h2>
            <DoodleUnderline className={styles.underline} />
          </div>
          <span className={styles.handNote}>
            <DoodleStar className={styles.star} />
            {contactContent.handNote}
          </span>
        </div>

        <div className={styles.actions}>
          <MagneticButton
            as="a"
            href={contactContent.emailHref}
            className={styles.primaryCta}
            strength={0.32}
            data-cursor="View"
          >
            <span>{contactContent.ctaLabel}</span>
            <ArrowUpRight size={20} />
          </MagneticButton>

          <button type="button" onClick={handleCopy} className={styles.emailCopy}>
            <span>{copied ? 'Copied to clipboard!' : contactContent.email}</span>
            {copied ? <Check size={16} /> : <Copy size={16} />}
          </button>
        </div>

        <div className={styles.metaGrid}>
          <div>
            <span className={styles.metaLabel}>Links</span>
            <div className={styles.linkRow}>
              <a href={contactContent.linkedinHref} target="_blank" rel="noreferrer">
                {contactContent.linkedinLabel} ↗
              </a>
              <a href={contactContent.resumeHref}>{contactContent.resumeLabel} ↓</a>
            </div>
          </div>

          <div>
            <span className={styles.metaLabel}>Local Time · {siteConfig.locationLabel}</span>
            <p className={styles.clockLine}>
              <LiveLocalClock /> <span>{siteConfig.timezoneAbbr}</span>
            </p>
          </div>

          <div className={styles.colophon}>
            <span className={styles.metaLabel}>Colophon</span>
            <p>{contactContent.copyright}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
