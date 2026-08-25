import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#17352f",
        moss: "#667f55",
        oat: "#f5f1e8",
        linen: "#fbf8f1",
        gold: "#c59b45"
      },
      boxShadow: {
        soft: "0 12px 30px rgba(23, 53, 47, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
