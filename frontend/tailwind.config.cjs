/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        primary: "#0ea5a4",
        accent: "#6366f1",
      },
      boxShadow: {
        card: '0 6px 20px rgba(2,6,23,0.18)',
      },
    },
  },
  plugins: [],
}
