/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#8b5cf6',
          electric: '#7c3aed',
          glow: '#a855f7',
          soft: '#c4b5fd',
        },
        surface: {
          bg: '#09090b',
          panel: '#12101a',
          raised: '#1a1726',
          border: '#272338',
          muted: '#312d45',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'Segoe UI', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(139,92,246,0.3), 0 8px 30px rgba(0,0,0,0.35)',
      },
    },
  },
  plugins: [],
}
