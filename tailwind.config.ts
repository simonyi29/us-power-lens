import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#16201b",
        paper: "#f7f8f4",
        line: "#dfe4dc",
        muted: "#66736a",
        accent: "#126b61",
        amberline: "#b9822b",
        risk: "#9b3d2e"
      },
      boxShadow: {
        focus: "0 0 0 1px rgba(18, 107, 97, 0.28)"
      }
    }
  },
  plugins: []
};

export default config;
