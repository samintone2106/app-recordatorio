/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#eef4ff',
          100: '#dde8ff',
          200: '#b9cfff',
          300: '#8aadff',
          400: '#5b86ff',
          500: '#3662ff',
          600: '#2346e6',
          700: '#1c37b3',
          800: '#172d8f',
          900: '#132770'
        },
        accent: {
          300: '#f5b8ff',
          400: '#e98bff',
          500: '#c65dff',
          600: '#9a3fe2'
        },
        surface: {
          50:  '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          800: '#1e293b',
          900: '#0f172a',
          950: '#020617'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        soft: '0 4px 24px -4px rgba(15,23,42,0.08)',
        ring: '0 0 0 4px rgba(54,98,255,0.18)',
        glow: '0 10px 40px -10px rgba(91,134,255,0.45)',
        'glow-accent': '0 10px 40px -10px rgba(198,93,255,0.35)'
      },
      borderRadius: { xl2: '1.25rem', xl3: '1.75rem' },
      backgroundImage: {
        'grid-fade': 'radial-gradient(circle at center, rgba(255,255,255,0.06) 1px, transparent 1px)',
        'mesh':
          'radial-gradient(at 15% 10%, rgba(54,98,255,0.25) 0, transparent 45%),' +
          'radial-gradient(at 85% 20%, rgba(198,93,255,0.18) 0, transparent 50%),' +
          'radial-gradient(at 50% 100%, rgba(23,45,143,0.3) 0, transparent 55%)'
      },
      animation: {
        'fade-up': 'fadeUp .35s ease-out',
        'pop': 'pop .25s ease-out',
        'shimmer': 'shimmer 2.2s linear infinite',
        'float-slow': 'floatSlow 9s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 2.6s ease-in-out infinite'
      },
      keyframes: {
        fadeUp: { '0%': { opacity: 0, transform: 'translateY(8px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
        pop: { '0%': { transform: 'scale(.96)' }, '100%': { transform: 'scale(1)' } },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' }
        },
        floatSlow: {
          '0%,100%': { transform: 'translate3d(0,0,0)' },
          '50%': { transform: 'translate3d(0,-14px,0)' }
        },
        pulseGlow: {
          '0%,100%': { boxShadow: '0 0 0 0 rgba(91,134,255,0.45)' },
          '50%': { boxShadow: '0 0 0 14px rgba(91,134,255,0)' }
        }
      }
    }
  },
  plugins: []
}
