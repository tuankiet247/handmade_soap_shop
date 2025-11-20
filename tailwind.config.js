/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        amber: {
          50: "#fffbeb",
          100: "#F5DFA0",
          200: "#E8E5C2",
          300: "#E8E5C2",
          400: "#E8E5C2",
          500: "#f59e0b",
          600: "#d97706",
          700: "#6f4824",
          800: "#606e41",
          900: "#606e41",
        },
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
      },
    },
  },
  plugins: [],
};
