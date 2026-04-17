/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'safe-green': '#16a34a',
        'unsafe-red': '#dc2626',
      },
    },
  },
  plugins: [],
}
