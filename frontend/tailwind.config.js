/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        burgundy: {
          50: '#fdf4f5',
          100: '#fbe8eb',
          200: '#f6d1d7',
          300: '#eea9b4',
          400: '#e47a8c',
          500: '#d94f66',
          600: '#c23150',
          700: '#a32444',
          800: '#88213e',
          900: '#741f3a',
          950: '#420d1d',
        },
        gold: {
          50: '#fefce8',
          100: '#fef9c3',
          200: '#fef08a',
          300: '#fde047',
          400: '#facc15',
          500: '#eab308',
          600: '#ca8a04',
          700: '#a16207',
          800: '#854d0e',
          900: '#713f12',
          950: '#422006',
        },
        bronze: {
          50: '#faf8f5',
          100: '#f2ede4',
          200: '#e4d9c7',
          300: '#d2bfa2',
          400: '#bc9e79',
          500: '#ad855e',
          600: '#9f7352',
          700: '#855d46',
          800: '#6d4d3d',
          900: '#5a4033',
          950: '#30211a',
        }
      },
      fontFamily: {
        sans: ['DM Sans', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['Crimson Pro', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
}