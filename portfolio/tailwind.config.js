/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#050816',
        void: '#000000',
        surface: 'rgba(255, 255, 255, 0.025)',
        'surface-hover': 'rgba(255, 255, 255, 0.045)',
        ink: '#F2F2F2',
        muted: '#8A8A8A',
        hairline: 'rgba(255, 255, 255, 0.06)',
        coral: '#E8423F',
        copper: '#C96858',
        navy: '#0B1220',
      },
      fontFamily: {
        display: ['var(--font-display)'],
        serif: ['var(--font-serif-fallback)'],
        heading: ['var(--font-ui)'],
        ui: ['var(--font-ui)'],
        sans: ['var(--font-ui)', '"DM Sans"', 'system-ui', 'sans-serif'],
        mono: ['var(--font-ui)'],
        code: ['var(--font-code)'],
      },
    },
  },
  plugins: [],
};
