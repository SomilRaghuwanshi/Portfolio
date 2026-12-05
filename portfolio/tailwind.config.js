/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#0A0A0A',
        void: '#000000',
        surface: '#111111',
        'surface-hover': '#161616',
        ink: '#F2F2F2',
        muted: '#8A8A8A',
        hairline: '#222222',
        coral: '#E8423F',
        copper: '#C96858',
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
