/** @type {import('tailwindcss').Config} */
export default {
  content: ['./app/**/*.{js,jsx}', './components/**/*.{js,jsx}', './lib/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#0b1120',
          900: '#0f172a',
          800: '#1e293b',
        },
        wa: '#25D366',
      },
      boxShadow: {
        card: '0 1px 2px rgba(15,23,42,.04), 0 8px 24px -12px rgba(15,23,42,.12)',
        pop: '0 20px 50px -20px rgba(15,23,42,.35)',
      },
    },
  },
  plugins: [],
};
