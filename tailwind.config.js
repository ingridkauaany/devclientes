/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          900: "#0B1526",
          800: "#0F2440",
          700: "#16305C",
          600: "#1E3A6B",
          500: "#2F5FA8",
        },
        brand: {
          green: "#4CAF6D",
          greenDark: "#3B9257",
          coral: "#D9776B",
        },
        surface: {
          light: "#FFFFFF",
          lightAlt: "#F5F7FB",
          dark: "#131F35",
          darkAlt: "#0F1B30",
        },
        ink: {
          light: "#1B2436",
          lightMuted: "#5B6785",
          dark: "#E7ECF6",
          darkMuted: "#8B98B8",
        },
      },
      fontFamily: {
        display: ["Sora", "sans-serif"],
        body: ["Inter", "sans-serif"],
        mono: ["IBM Plex Mono", "monospace"],
      },
      borderRadius: {
        xl2: "1.25rem",
      },
      boxShadow: {
        soft: "0 4px 24px -6px rgba(15, 36, 64, 0.12)",
        softDark: "0 4px 24px -6px rgba(0, 0, 0, 0.4)",
      },
      keyframes: {
        drawCheck: {
          "0%": { strokeDashoffset: 24 },
          "100%": { strokeDashoffset: 0 },
        },
        popIn: {
          "0%": { transform: "scale(0.9)", opacity: 0 },
          "100%": { transform: "scale(1)", opacity: 1 },
        },
      },
      animation: {
        drawCheck: "drawCheck 0.5s ease forwards",
        popIn: "popIn 0.25s ease forwards",
      },
    },
  },
  plugins: [],
};
