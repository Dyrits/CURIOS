import { defineConfig } from "vite";

// The build is a static single-page app: relative asset paths, so a Capacitor or Tauri wrapper can load it from any origin or folder.
export default defineConfig({
  base: "./",
  build: { outDir: "../../dist", emptyOutDir: true },
  optimizeDeps: { entries: ["entry.ts"] },
});
