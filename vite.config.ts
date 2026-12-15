import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

/* npm run dev  ->  http://localhost:3000
   In dev, requests to /api/v1 are forwarded to the real server (no CORS error). */
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    strictPort: false,
    proxy: {
      "/api/v1": {
        target: "https://travelrich.189.72.147.231.sslip.io",
        changeOrigin: true,
        secure: false,
      },
    },
  },
  preview: { port: 3000 },
});
