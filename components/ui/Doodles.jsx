'use client';

export function DoodleArrow({ className = '', stroke = 'currentColor' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 120 74"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        data-draw
        d="M8 10C44 8 82 22 104 60"
        stroke={stroke}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        data-draw
        d="M90 54L106 62L108 43"
        stroke={stroke}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function DoodleUnderline({ className = '', stroke = 'var(--accent)' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 260 22"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        data-draw
        d="M4 15C58 4 148 2 256 12"
        stroke={stroke}
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function DoodleCircle({ className = '', stroke = 'var(--accent)' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 220 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        data-draw
        d="M174 16C116 2 18 14 14 52C11 84 102 92 162 78C208 66 222 36 184 18C164 9 138 7 118 9"
        stroke={stroke}
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function DoodleStar({ className = '', fill = 'var(--accent-2)', stroke = 'none' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        data-draw
        d="M24 3L28.6 17.4L44 19L32 28L36 44L24 34.8L12 44L16 28L4 19L19.4 17.4L24 3Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function DoodleSparkle({ className = '', stroke = 'var(--accent)' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        data-draw
        d="M32 6V58M6 32H58M14 14L50 50M50 14L14 50"
        stroke={stroke}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
