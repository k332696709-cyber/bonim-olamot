import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#003366',
          50:  '#e6edf5',
          100: '#ccdaeb',
          200: '#99b5d7',
          300: '#6691c3',
          400: '#336caf',
          500: '#003366',
          600: '#002952',
          700: '#001f3d',
          800: '#001529',
          900: '#000a14',
        },
        // sand = the page grey the site always had (not cream)
        sand: '#f1f1f1',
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
