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
        ink: "#06131f",
        mist: "#eef6ff",
        aurora: "#0ea5e9",
        mint: "#22c55e",
        ember: "#f97316",
        rose: "#f43f5e"
      },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"]
      },
      boxShadow: {
        soft: "0 18px 60px rgba(15, 23, 42, 0.12)",
        panel: "0 10px 30px rgba(8, 15, 30, 0.08)"
      },
      backgroundImage: {
        "hero-grid":
          "radial-gradient(circle at top left, rgba(14,165,233,0.16), transparent 30%), radial-gradient(circle at top right, rgba(34,197,94,0.12), transparent 24%), linear-gradient(180deg, rgba(255,255,255,0.95), rgba(240,249,255,0.92))"
      }
    }
  },
  plugins: []
};

export default config;
