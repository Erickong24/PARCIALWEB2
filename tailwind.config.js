/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#0f172a', // Slate 900
          light: '#1e293b', // Slate 800
        },
        secondary: {
          DEFAULT: '#10b981', // Emerald 500
          hover: '#059669', // Emerald 600
        },
        light: '#f8fafc', // Slate 50
        gray: {
          light: '#f1f5f9', // Slate 100
          DEFAULT: '#94a3b8', // Slate 400
          dark: '#475569', // Slate 600
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
