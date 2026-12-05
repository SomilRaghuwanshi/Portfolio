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
        display: ['"Cravelo"', '"Instrument Serif"', '"Cormorant Garamond"', 'Georgia', 'serif'],
        serif: ['"Instrument Serif"', '"Cormorant Garamond"', 'Georgia', 'serif'],
        heading: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['"DM Sans"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};
