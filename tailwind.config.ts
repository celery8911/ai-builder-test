import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#17202A",
        mist: "#EEF3F6",
        steel: "#506170",
        moss: "#3E6B55",
        coral: "#C85F43",
        gold: "#B88A2B"
      }
    }
  },
  plugins: []
};

export default config;
