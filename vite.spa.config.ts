// Browser-only test build (see spa/main.tsx). Run: npx vite build --config vite.spa.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";

export default defineConfig({
  root: path.resolve(__dirname, "spa"),
  base: "./",
  // No backend in the test build: real Supabase settings are never bundled. Session pages show as unavailable.
  envDir: path.resolve(__dirname, "spa"),
  define: {
    "import.meta.env.VITE_SUPABASE_URL": JSON.stringify("https://backend-disabled.invalid"),
    "import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY": JSON.stringify("disabled-in-test-build"),
    "import.meta.env.VITE_SUPABASE_PROJECT_ID": JSON.stringify("disabled"),
  },
  publicDir: path.resolve(__dirname, "public"),
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  build: { outDir: path.resolve(__dirname, "dist-spa"), emptyOutDir: true },
});
