import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./index.html",
    "./src/**/*.{vue,ts,js,tsx}",
    "../../packages/ui/src/**/*.{vue,ts,js,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        "frog-dark": "#0d2b26",
        "frog": "#1c5d4d",
        "frog-light": "#49c39e",
        "mint": "#9ef5d1",
        "cream": "#f7fff5"
      },
      boxShadow: {
        glow: "0 0 0 3px rgba(73,195,158,0.35)",
      },
      borderRadius: {
        xl: "18px",
        "2xl": "24px",
      },
    },
  },
  plugins: [],
};

export default config;
