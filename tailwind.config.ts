import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./content/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ivory: "#F7F4EC",
        porcelain: "#FDFBF6",
        // Palette colours come from the CSS variables in app/globals.css, so one switch there changes them all.
        ink: "rgb(var(--ink-rgb) / <alpha-value>)",
        graphite: "#545B66",
        powder: "rgb(var(--powder-rgb) / <alpha-value>)",
        toile: "rgb(var(--toile-rgb) / <alpha-value>)",
        tint: "rgb(var(--tint-rgb) / <alpha-value>)",
        "on-tint": "var(--on-tint)",
        botanical: "#B6C0BC"
      },
      fontFamily: {
        serif: ["var(--font-editorial)"],
        sans: ["var(--font-manrope)"]
      }
    }
  },
  plugins: []
};

export default config;
