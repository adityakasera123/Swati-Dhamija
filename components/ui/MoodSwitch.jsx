'use client';

import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/components/providers/ThemeProvider';
import styles from './MoodSwitch.module.scss';

export function MoodSwitch() {
  const { theme, toggleTheme } = useTheme();
  const isLight = theme === 'light';

  return (
    <button
      type="button"
      className={styles.switch}
      onClick={toggleTheme}
      aria-label={`Switch to ${isLight ? 'night' : 'day'} mode`}
      aria-pressed={isLight}
      data-cursor="Mood"
    >
      <span className={`${styles.option} ${!isLight ? styles.active : ''}`}>
        <Moon size={12} strokeWidth={2.2} />
        <span>Night</span>
      </span>
      <span className={`${styles.option} ${isLight ? styles.active : ''}`}>
        <Sun size={12} strokeWidth={2.2} />
        <span>Day</span>
      </span>
    </button>
  );
}
