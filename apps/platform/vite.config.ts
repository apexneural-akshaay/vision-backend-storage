import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  server: {
    port: 5176,
  },
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@vision/ui": path.resolve(__dirname, "../../packages/ui/src"),
      "@vision/auth": path.resolve(__dirname, "../../packages/auth/src"),
      "@vision/types": path.resolve(__dirname, "../../packages/types/src"),
    },
  },
});
