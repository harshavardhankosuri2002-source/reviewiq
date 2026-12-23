/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // Names used by the profile and business-case windows, mapped to the VOX palette
      colors: {
        midnight: { DEFAULT: '#101614', light: '#2A3430' },
        deepnavy: '#101614',
        lightgray: '#F3F6F4',
        bordergray: '#CFD8D3',
        slateSecondary: '#45524C',
        sky: { DEFAULT: '#CFD8D3', 100: '#E3EDE8', 200: '#CFD8D3', 500: '#0B5D45', 600: '#0B5D45', 700: '#084936' },
        iceberg: { DEFAULT: '#E9F0EC', 100: '#E9F0EC', 200: '#CFD8D3', 600: '#0B5D45' },
        glacier: { DEFAULT: '#0B5D45', light: '#E9F0EC', dark: '#084936', deep: '#0B5D45' },
        feedback: { positive: '#0B5D45', mixed: '#8A5A0B', negative: '#A83210' },
      },
      fontFamily: {
        sans: ['IBM Plex Sans', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 2px 10px rgba(24, 44, 69, 0.04), 0 1px 3px rgba(24, 44, 69, 0.02)',
        'card': '0 4px 20px -2px rgba(24, 44, 69, 0.06), 0 2px 6px -1px rgba(24, 44, 69, 0.04)',
        'card-hover': '0 12px 32px -4px rgba(24, 44, 69, 0.12), 0 4px 12px -2px rgba(24, 44, 69, 0.06)',
        'glow-iceberg': '0 0 25px -5px rgba(2, 132, 199, 0.25)',
        'phone-3d': '0 25px 50px -12px rgba(24, 44, 69, 0.25), 0 0 0 1px rgba(140, 188, 229, 0.3)',
        'phone-floating': '0 30px 60px -15px rgba(24, 44, 69, 0.2), 0 10px 20px -5px rgba(24, 44, 69, 0.1)',
      }
    },
  },
  plugins: [],
}
