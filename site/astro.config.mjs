import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://www.sinocrypt.org",
  vite: {
    plugins: [tailwindcss()],
    build: { cssTarget: ["safari15", "chrome100"] },
  },
});
