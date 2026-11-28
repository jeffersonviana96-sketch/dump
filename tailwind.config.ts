import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#111315", side: "#17191C", card: "#1E2226", line: "#30353A",
        brand: "#FF8A00", accent: "#FFC247", ink: "#F1F3F5", mute: "#9AA0A6",
        ok: "#38C77B", danger: "#F05252",
      },
      fontFamily: {
        display: ["var(--font-display)", "Arial Narrow", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      borderRadius: { DEFAULT: "3px", md: "4px", lg: "6px" },
    },
  },
  plugins: [],
};
export default config;
