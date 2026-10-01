import { foldkit } from "@foldkit/vite-plugin";
import { defineConfig } from "vite";

// The build is a static single-page app: relative asset paths, so a Capacitor or Tauri wrapper can load it from any origin or folder.
export default defineConfig({
  base: "./",
  plugins: [foldkit()],
  build: { outDir: "../../dist", emptyOutDir: true },
  optimizeDeps: { entries: ["entry.ts"] },
});
