import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [react(), tailwindcss(), tsconfigPaths()],
  server: {
    host: "::",
    port: 8080,
    proxy: {
      // Local dev: proxy function calls to netlify dev (port 9999) if running.
      // In production Netlify routes /.netlify/functions/* automatically.
    },
  },
  build: {
    outDir: "dist",
    sourcemap: false,
  },
});
