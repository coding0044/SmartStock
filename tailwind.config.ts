import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#17243a",
        muted: "#77849a",
        line: "#e8edf4",
        canvas: "#f6f8fb",
        brand: { DEFAULT: "#3468f6", dark: "#2453d7", soft: "#edf2ff" },
      },
      boxShadow: {
        card: "0 2px 10px rgba(28, 48, 82, 0.045)",
        pop: "0 16px 48px rgba(20, 35, 65, .16)",
      },
    },
  },
  plugins: [],
};
export default config;
