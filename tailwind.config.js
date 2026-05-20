/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        gov: {
          primary: {
            DEFAULT: '#0A4D3C',
            dark: '#083D30',
            hover: '#0C5A46',
          },
          surface: {
            DEFAULT: '#FFFFFF',
            alt: '#FAF8F2',
            hover: '#F5F0E6',
            border: '#E2DDD3',
          },
          text: {
            primary: '#1A1A1A',
            secondary: '#6B6355',
            inverse: '#FFFFFF',
          },
          accent: {
            gold: '#D4AF37',
            goldMuted: 'rgba(212, 175, 55, 0.25)',
            red: '#C0392B',
            redBg: '#FDEDEC',
          },
          navy: '#1B365D',
        }
      },
      fontFamily: {
        arabic: ['Cairo', 'Tajawal', 'Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        panel: '0 16px 40px rgba(27, 54, 93, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.86)',
        subtle: '0 8px 24px rgba(27, 54, 93, 0.06)',
      },
      backgroundImage: {
        'zellige-pattern': "url('/background.png')",
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        scaleUp: {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
      animation: {
        'fade-in': 'fadeIn 200ms ease-out forwards',
        'scale-up': 'scaleUp 250ms cubic-bezier(0.16, 1, 0.3, 1) forwards',
      },
    },
  },
  plugins: [],
};
