/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: { DEFAULT: '#FBF9F6', 50: '#FFFEFC', 100: '#FBF9F6', 200: '#F5F1EB', 300: '#EFE9E1' },
        sand: { 100: '#EFE7DB', 200: '#E4D8C7', 300: '#D5C5AE', 400: '#C3AF93', 500: '#A8916F' },
        blush: { 100: '#F6ECE9', 200: '#EEDAD4', 300: '#E0C0B7', 400: '#CFA396', 500: '#B9836F' },
        charcoal: { DEFAULT: '#23211F', 900: '#171614', 800: '#23211F', 700: '#34312D', 600: '#4A463F', 500: '#6B655C', 400: '#8C857A', 300: '#B3ACA1' },
        olive: { 500: '#6E7259', 600: '#585B46' },
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      letterSpacing: { widest: '0.22em', brand: '0.35em' },
      boxShadow: {
        card: '0 1px 2px rgba(35,33,31,0.04), 0 8px 30px -12px rgba(35,33,31,0.12)',
        lift: '0 18px 50px -18px rgba(35,33,31,0.28)',
        soft: '0 2px 20px rgba(35,33,31,0.06)',
      },
      transitionTimingFunction: { silk: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      keyframes: {
        'fade-up': { '0%': { opacity: '0', transform: 'translateY(14px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        'fade-in': { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        'slide-in-right': { '0%': { transform: 'translateX(100%)' }, '100%': { transform: 'translateX(0)' } },
        'slide-down': { '0%': { opacity: '0', transform: 'translateY(-8px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        shimmer: { '100%': { transform: 'translateX(100%)' } },
        marquee: { '0%': { transform: 'translateX(0)' }, '100%': { transform: 'translateX(-50%)' } },
      },
      animation: {
        'fade-up': 'fade-up 0.7s cubic-bezier(0.22,1,0.36,1) both',
        'fade-in': 'fade-in 0.5s ease-out both',
        'slide-in-right': 'slide-in-right 0.35s cubic-bezier(0.22,1,0.36,1) both',
        'slide-down': 'slide-down 0.25s ease-out both',
        marquee: 'marquee 26s linear infinite',
      },
    },
  },
  plugins: [],
}
