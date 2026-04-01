/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        base: {
          950: '#080C14',
          900: '#0E1420',
          800: '#141C2E',
          700: '#1C2840',
          600: '#243250',
          500: '#2E4066',
        },
        gem: {
          DEFAULT: '#4F8EF7',
          bright: '#7BB3FF',
          dim:    '#1E3A6E',
          glow:   'rgba(79,142,247,0.12)',
        },
        sand: {
          DEFAULT: '#E2E8F4',
          dim:     '#8896B0',
          muted:   '#4A5A78',
        },
      },
      animation: {
        'bounce-dot': 'bounceDot 1s ease-in-out infinite',
        'fade-up':    'fadeUp 0.3s ease forwards',
        'shimmer':    'shimmer 2s linear infinite',
      },
      keyframes: {
        bounceDot: {
          '0%, 80%, 100%': { transform: 'translateY(0)', opacity: '0.4' },
          '40%':           { transform: 'translateY(-6px)', opacity: '1' },
        },
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% center' },
          '100%': { backgroundPosition: '200% center' },
        },
      },
    },
  },
  plugins: [],
}
