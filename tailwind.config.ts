import type { Config } from 'tailwindcss';
import { colors as legacyColors, periodicTableColors } from './src/data/predefined/colorConst';

/** Reads an RGB triplet CSS variable so Tailwind opacity modifiers (`bg-fg/10`) keep working. */
const token = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const categories = [
  'alkali',
  'alkaline',
  'transition',
  'post',
  'metalloid',
  'nonmetal',
  'halogen',
  'noble',
  'lanthanoid',
  'actinoid',
  'unknown',
] as const;

const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: '1rem', sm: '1.5rem', lg: '2.5rem' },
      // Padding and max-width only apply at the breakpoints listed here, so list them all.
      screens: { sm: '640px', md: '768px', lg: '1024px', xl: '1280px', '2xl': '1440px' },
    },
    extend: {
      fontFamily: {
        sans: ['var(--font-sans)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'var(--font-sans)', 'ui-sans-serif', 'sans-serif'],
      },
      colors: {
        // Legacy palette, still used by the old table components until they are rebuilt.
        ...legacyColors,
        ...periodicTableColors,
        primary: '#1a237e',
        secondary: '#0d47a1',

        // Design tokens (see globals.css for the light and dark values).
        bg: token('bg'),
        surface: { DEFAULT: token('surface'), 2: token('surface-2') },
        line: token('line'),
        fg: token('fg'),
        muted: token('muted'),
        subtle: token('subtle'),
        accent: { DEFAULT: token('accent'), fg: token('accent-fg') },
        cat: Object.fromEntries(categories.map(c => [c, token(`cat-${c}`)])),
      },
      maxWidth: {
        '8xl': '96rem',
      },
      keyframes: {
        spin: { to: { transform: 'rotate(360deg)' } },
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'sheet-up': { from: { transform: 'translateY(100%)' } },
        'drawer-in': { from: { transform: 'translateX(100%)' } },
      },
      animation: {
        'fade-up': 'fade-up 0.6s ease-out both',
        'sheet-up': 'sheet-up 0.28s cubic-bezier(0.32, 0.72, 0, 1)',
        'drawer-in': 'drawer-in 0.28s cubic-bezier(0.32, 0.72, 0, 1)',
      },
    },
  },
  plugins: [],
};

export default config;
