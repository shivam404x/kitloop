/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#eef4fa',
          100: '#d7e4f2',
          200: '#b3cce5',
          500: '#274d7a',
          700: '#16355c',
          800: '#112947',
          900: '#0F2744',
          950: '#09192e',
        },
        teal: {
          50: '#effcfb',
          100: '#d7f7f3',
          200: '#b0eee7',
          500: '#14b8a6',
          600: '#0E9488',
          700: '#0b766c',
        },
        amber: {
          50: '#fffbeb',
          100: '#fef3c7',
          400: '#fbbf24',
          500: '#F59E0B',
          600: '#d97706',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
