import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: "#1e3a5f",
        navyDark: "#152f4d",
        navyLight: "#2c4f7c",
        accent: "#dc2626",
        accentDark: "#b91c1c",
        paper: "#f5f3ee",
        cream: "#fbf9f4",
        line: "#d8d3c7",
        ink: "#1a1d21",
        muted: "#6b7280",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
        display: ["Space Grotesk", "Inter", "system-ui", "sans-serif"],
        mono: ["ui-monospace", "SF Mono", "Menlo", "Consolas", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
