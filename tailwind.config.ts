import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // forest = the brand green (chosen as "number 3, ירוק יער" from the colour samples, Dec 2026).
        // It replaced the old navy blue one-to-one: same shade numbers, 800 = the dark field, 500 = main.
        forest: {
          DEFAULT: '#1c5429',
          50:  '#eff6f0',
          100: '#cddfd1',
          200: '#a5caae',
          300: '#3bb056',
          400: '#308844',
          500: '#1c5429',
          600: '#184924',
          700: '#164321',
          800: '#143d1e',
          900: '#0d2111',
        },
        // ember = the amber accent, used ONLY on dark green fields (accent words, main buttons there).
        // Text on an ember button is always dark (forest-900), never white. On light surfaces use forest.
        ember: {
          DEFAULT: '#f59e0b',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fbbf24',
          400: '#f59e0b',
          500: '#d97706',
          600: '#b45309',
          700: '#92400e',
        },
        // sand = the page grey the site always had (not cream)
        sand: '#f1f1f1',
        // burgundy is now ONLY the danger / error / decline red (form errors, delete, "declined").
        // Brand uses of it were moved to forest (light surfaces) and ember (dark fields).
        burgundy: {
          DEFAULT: '#800020',
          50:  '#fdecec',
          100: '#fbd0d0',
          200: '#f29a9a',
          300: '#ef4444',
          400: '#dc2626',
          500: '#800020',
          600: '#66001a',
          700: '#4d0013',
          800: '#33000d',
          900: '#1a0006',
        },
      },
      fontFamily: {
        // Body text: Assistant. Headings, prices and big numbers: Secular One (single weight). See .claude/skills/design-language.
        sans:    ['var(--font-body)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'var(--font-body)', 'system-ui', 'sans-serif'],
        serif:   ['var(--font-display)', 'var(--font-body)', 'system-ui', 'sans-serif'],
        mono:    ['var(--font-mono)', 'var(--font-body)', 'monospace'],
      },
      borderRadius: {
        xl:    '0.75rem',
        '2xl': '1rem',
        '3xl': '1.25rem',
      },
      boxShadow: {
        // No shadows: structure comes from flat colour fields and lines.
        luxury: 'none',
        card:   'none',
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
  ],
}

export default config
