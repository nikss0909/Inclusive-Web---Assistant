/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          blue: '#2563EB',
          red: '#EF4444',
          green: '#10B981',
          orange: '#F59E0B',
          purple: '#8B5CF6',
          cyan: '#06B6D4',
        },
        bg: {
          light: '#F8FAFC',
          dark: '#0F172A',
        },
        card: {
          light: '#FFFFFF',
          dark: '#1E293B',
        },
        text: {
          light: '#1E293B',
          dark: '#F8FAFC',
        }
      },
      fontFamily: {
        sans: ['Inter', 'Outfit', 'sans-serif'],
      },
      scale: {
        '103': '1.03',
      }
    },
  },
  plugins: [],
}
