/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: {
          950: '#070709',
          900: '#0D0D0F',
          800: '#111113',
          700: '#161618',
          600: '#1C1C1F',
          500: '#232327',
        },
        cream: {
          50: '#FDFCF9',
          100: '#F9F6F0',
          200: '#F5F0E8',
          300: '#EDE6D8',
          400: '#DED5C4',
          500: '#C8BCA8',
        },
        navy: {
          950: '#060D1A',
          900: '#0A1528',
          800: '#0F1F3D',
          700: '#1A2744',
          600: '#243557',
          500: '#2D3F6B',
          400: '#3B5185',
        },
        maroon: {
          950: '#2D0009',
          900: '#4A0012',
          800: '#6B001A',
          700: '#8B0020',
          600: '#A8002A',
          500: '#BF0032',
          400: '#D4193F',
        },
        latech: {
          maroon: '#8B001F',
          navy: '#1A2744',
          gold: '#C8A951',
        },
      },
      fontFamily: {
        display: ['Cormorant Garamond', 'Georgia', 'serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.65rem', { lineHeight: '1rem' }],
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '128': '32rem',
      },
      maxWidth: {
        '8xl': '88rem',
        '9xl': '96rem',
      },
      borderRadius: {
        '4xl': '2rem',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'shimmer': 'shimmer 1.5s infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      backdropBlur: {
        xs: '2px',
      },
      boxShadow: {
        'glow-maroon': '0 0 24px rgba(139, 0, 31, 0.15)',
        'glow-navy': '0 0 24px rgba(26, 39, 68, 0.3)',
        'card': '0 1px 3px rgba(0,0,0,0.4), 0 8px 24px rgba(0,0,0,0.2)',
        'card-hover': '0 4px 6px rgba(0,0,0,0.4), 0 16px 32px rgba(0,0,0,0.3)',
        'search': '0 8px 32px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.05)',
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
}
