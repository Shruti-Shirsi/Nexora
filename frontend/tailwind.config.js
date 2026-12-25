/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        nexora: {
          dark: '#080B16',
          navy: '#101629',
          card: '#141D32',
          cardHover: '#1A253E',
          border: '#1F2C4C',
          borderLight: '#2A3C66',
          primary: '#7667F7',
          primaryGlow: 'rgba(118, 103, 247, 0.25)',
          secondary: '#19C6D8',
          secondaryGlow: 'rgba(25, 198, 216, 0.25)',
          text: '#F5F7FF',
          muted: '#9AA7BD',
          success: '#25C58A',
          warning: '#F5B942',
          error: '#F06464',
        }
      },
      boxShadow: {
        'glow-primary': '0 0 20px rgba(118, 103, 247, 0.35)',
        'glow-secondary': '0 0 20px rgba(25, 198, 216, 0.35)',
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      }
    },
  },
  plugins: [],
}

