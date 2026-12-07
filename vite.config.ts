import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { viteSingleFile } from "vite-plugin-singlefile";
import path from "node:path";

// Single-file build so dist/index.html opens straight from disk (file://), no server needed.
export default defineConfig({
  plugins: [react(), tailwindcss(), viteSingleFile()],
  base: "./",
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  build: { assetsInlineLimit: 100_000_000, cssCodeSplit: false },
});
