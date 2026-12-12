import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        kova: {
          black: "#0A0A0A",
          white: "#FFFFFF",
          stone: "#F5F5F4",
          orange: "#FF4D00"
        }
      },
      boxShadow: {
        soft: "0 18px 50px rgba(10, 10, 10, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
