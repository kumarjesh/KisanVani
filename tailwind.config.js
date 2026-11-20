/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FFFDF7',
          100: '#FAF4E8',
          200: '#F5E8D0',
        },
        agri: {
          dark: '#0D3813',
          DEFAULT: '#1B5E20',
          light: '#2E7D32',
          surface: '#E8F5E9',
        },
        amberGold: {
          DEFAULT: '#FF8F00',
          light: '#FFA000',
          dark: '#E65100',
          surface: '#FFF8E1',
        },
        alertRed: {
          DEFAULT: '#C62828',
          surface: '#FFEBEE',
        }
      },
      fontFamily: {
        sans: ['System-UI', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      animation: {
        'pulse-subtle': 'pulseHalo 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'wave-bar': 'waveBar 1.2s ease-in-out infinite',
      },
      keyframes: {
        pulseHalo: {
          '0%, 100%': { transform: 'scale(1)', opacity: '1', boxShadow: '0 0 0 0 rgba(27, 94, 32, 0.4)' },
          '50%': { transform: 'scale(1.04)', opacity: '0.9', boxShadow: '0 0 0 20px rgba(27, 94, 32, 0)' },
        },
        waveBar: {
          '0%, 100%': { height: '12px' },
          '50%': { height: '36px' },
        }
      }
    },
  },
  plugins: [],
}
