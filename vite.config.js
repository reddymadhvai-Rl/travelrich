import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    strictPort: true,
    proxy: {
      "/api": {
        target: "https://travelrich.189.72.147.231.sslip.io",
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
