/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#FC4C02",
        primaryDark: "#D84300",
        secondary: "#2E3A59",
        accent: "#7C5CFF",
        success: "#22C55E",
        warning: "#F59E0B",
        danger: "#EF4444",
        bgLight: "#F9FAFB",
        textPrimary: "#111827",
        textSecondary: "#6B7280",
        darkBg: "#0F172A",
        darkSurface: "#1E293B",
      },
    },
  },
  plugins: [],
};