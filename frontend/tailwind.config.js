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
        dark: {
          primary: '#1a1a2e',
          secondary: '#16213e',
          accent: '#0f3460',
          text: '#e94560',
          highlight: '#533483'
        }
      },
      boxShadow: {
        'neon': '0 0 5px theme("colors.dark.text"), 0 0 20px theme("colors.dark.text")',
        'neon-lg': '0 0 10px theme("colors.dark.text"), 0 0 30px theme("colors.dark.text")'
      }
    },
  },
  plugins: [],
}
