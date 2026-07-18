/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        moss: { DEFAULT: '#2F4A3D', dark: '#1F332A', light: '#3E5F4E' },
        fern: { DEFAULT: '#4C7A5E', light: '#6B9A7D', dark: '#3A5F49' },
        linen: { DEFAULT: '#F6F3EC', dark: '#ECE6D8' },
        clay: { DEFAULT: '#96603D', light: '#B3805C', dark: '#764A2E' },
        ink: { DEFAULT: '#232019', light: '#4A4539' },
        gold: '#C9A15C',
      },
      fontFamily: {
        display: ['"Fraunces"', 'serif'],
        sans: ['"Inter"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      backgroundImage: {
        'stitch': "repeating-linear-gradient(90deg, currentColor 0, currentColor 6px, transparent 6px, transparent 12px)",
      },
    },
  },
  plugins: [],
};
