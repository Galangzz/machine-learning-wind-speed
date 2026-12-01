export const T = {
  bg: '#F6F3EC',
  surface: '#FFFFFF',
  ink: '#16181D',
  muted: '#6E7278',
  rule: '#DCD6C9',
  accent: '#0E6B62',
  accentSoft: '#D8E8E4',
  warn: '#B26B2B',
  danger: '#A33A2F',
} as const;

export const FONT = {
  display: 'Newsreader',
  body: 'Inter',
  mono: 'JetBrains Mono',
} as const;

export const TYPE = {h1: 104, h2: 64, h3: 40, body: 30, small: 22, micro: 16} as const;

export const PAD = 96;

export type Tone = 'accent' | 'warn' | 'danger' | 'mute';

export const toneColor = (tone: Tone | undefined): string => {
  switch (tone) {
    case 'accent':
      return T.accent;
    case 'warn':
      return T.warn;
    case 'danger':
      return T.danger;
    default:
      return T.muted;
  }
};

/** Indonesian decimal comma, thin space for thousands. */
export const fmt = (value: number, digits = 2): string => {
  const fixed = Math.abs(value).toFixed(digits);
  const [whole, fraction] = fixed.split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, '\u2009');
  const sign = value < 0 ? '−' : '';
  return fraction ? `${sign}${grouped},${fraction}` : `${sign}${grouped}`;
};
