/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#FCFBF7',
        parchment: '#F5EFE0',
        ink: '#1E1A16',
        maroon: {
          DEFAULT: '#7F1D1D',
          dark: '#581212',
        },
        saffron: {
          DEFAULT: '#C2410C',
          light: '#EA580C',
        },
        gold: {
          DEFAULT: '#B45309',
          bright: '#D97706',
          soft: '#F59E0B',
        },
        slatebg: {
          deep: '#0B0F19',
          card: '#111827',
          border: '#1F2937',
        },
      },
      fontFamily: {
        sans: ['"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
        serif: ['"Tiro Devanagari Hindi"', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};
