/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#eef7f4',
          100: '#d5ece4',
          200: '#add8cb',
          300: '#78bca9',
          400: '#469a85',
          500: '#277d69',
          600: '#1b6454',
          700: '#164f43',
          800: '#0f3c32',
          900: '#052e23',
          950: '#031d16',
        },
        gold: {
          50: '#fcf9f0',
          100: '#f7efd9',
          200: '#eedcb0',
          300: '#e2c27e',
          400: '#d5a84f',
          500: '#c89232',
          600: '#ad7526',
          700: '#8a5921',
          800: '#724720',
          900: '#5e3b1e',
        },
        cream: {
          50: '#fdfcf9',
          100: '#f9f6ee',
          200: '#f1ebd9',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', '"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        luxury: '0 20px 50px -20px rgba(5, 46, 35, 0.16)',
        card: '0 10px 30px -12px rgba(5, 46, 35, 0.1)',
      },
      keyframes: {
        radar: {
          '0%': { transform: 'scale(1)', opacity: '0.75' },
          '70%': { transform: 'scale(2.1)', opacity: '0' },
          '100%': { transform: 'scale(2.2)', opacity: '0' },
        },
      },
      animation: {
        radar: 'radar 2.2s cubic-bezier(0.22, 1, 0.36, 1) infinite',
        'radar-delayed': 'radar 2.2s cubic-bezier(0.22, 1, 0.36, 1) 1.1s infinite',
      },
    },
  },
  plugins: [],
};
