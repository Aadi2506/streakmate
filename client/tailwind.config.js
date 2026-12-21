/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        background: "hsl(var(--background) / <alpha-value>)",
        foreground: "hsl(var(--foreground) / <alpha-value>)",
        card: {
          DEFAULT: "hsl(var(--card) / <alpha-value>)",
          foreground: "hsl(var(--card-foreground) / <alpha-value>)",
          border: "hsl(var(--card-border) / <alpha-value>)",
        },
        popover: {
          DEFAULT: "hsl(var(--popover) / <alpha-value>)",
          foreground: "hsl(var(--popover-foreground) / <alpha-value>)",
        },
        primary: {
          DEFAULT: "hsl(var(--primary) / <alpha-value>)",
          foreground: "hsl(var(--primary-foreground) / <alpha-value>)",
        },
        energy: {
          DEFAULT: "hsl(var(--energy) / <alpha-value>)",
          foreground: "hsl(var(--energy-foreground) / <alpha-value>)",
        },
        mint: {
          DEFAULT: "hsl(var(--mint) / <alpha-value>)",
          foreground: "hsl(var(--mint-foreground) / <alpha-value>)",
          soft: "hsl(var(--mint-soft) / <alpha-value>)",
        },
        cyan: {
          highlight: "hsl(var(--cyan-highlight) / <alpha-value>)",
        },
        pink: {
          highlight: "hsl(var(--pink-highlight) / <alpha-value>)",
        },
        muted: {
          DEFAULT: "hsl(var(--muted) / <alpha-value>)",
          foreground: "hsl(var(--muted-foreground) / <alpha-value>)",
        },
        border: "hsl(var(--border) / <alpha-value>)",
        input: "hsl(var(--input) / <alpha-value>)",
        ring: "hsl(var(--ring) / <alpha-value>)",
        supportive: {
          bg: "hsl(var(--supportive-bg) / <alpha-value>)",
          border: "hsl(var(--supportive-border) / <alpha-value>)",
          text: "hsl(var(--supportive-text) / <alpha-value>)",
        },
        streak: {
          50: "#f0fdf4",
          100: "#dcfce7",
          500: "#22c55e",
          600: "#16a34a",
          700: "#15803d",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        display: ["Plus Jakarta Sans", "system-ui", "-apple-system", "sans-serif"],
      },
      borderRadius: {
        xl: "var(--radius)",
        "2xl": "calc(var(--radius) + 0.5rem)",
        "3xl": "calc(var(--radius) + 1rem)",
      },
      animation: {
        "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        breathe: "breathe 19s ease-in-out infinite",
        flame: "flame-float 2.4s ease-in-out infinite",
        badge: "badge-pulse 2s ease-in-out infinite",
      },
      keyframes: {
        breathe: {
          "0%, 100%": { transform: "scale(1)", opacity: "0.8" },
          "21%": { transform: "scale(1.4)", opacity: "1" },
          "58%": { transform: "scale(1.4)", opacity: "1" },
          "100%": { transform: "scale(1)", opacity: "0.8" },
        },
      },
    },
  },
  plugins: [],
};
