/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {sans: ['Inter', 'ui-sans-serif', 'system-ui']},
      colors: {ink: '#070b12', panel: 'rgba(10,16,26,.72)', line: 'rgba(150,190,255,.18)'},
    },
  },
  plugins: [],
};
