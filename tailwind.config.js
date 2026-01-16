/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        slate: {
          800: '#1e293b',
          900: '#0f172a',
          950: '#020617',
        },
        cyan: {
            400: '#22d3ee',
            500: '#06b6d4',
        },
        teal: {
            400: '#2dd4bf',
            500: '#14b8a6',
        }
      },
      fontFamily: {
        english: ['System'], // Will be replaced with custom fonts later
        arabic: ['System'],
      },
    },
  },
  presets: [require("nativewind/preset")],
  plugins: [],
}
