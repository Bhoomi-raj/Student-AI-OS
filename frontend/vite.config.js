
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),

    tailwindcss(),

    VitePWA({
      registerType: "autoUpdate",

      includeAssets: [
        "studiq-logo.svg",
        "icon-180.png",
        "icon-192.png",
        "icon-512.png",
      ],

      manifest: {
        id: "/",

        name: "STUDIQ - Student Operating System",

        short_name: "STUDIQ",

        description:
          "Your intelligent student companion for academics, productivity, career and AI assistance.",

        theme_color: "#7C3AED",

        background_color: "#FFFFFF",

        display: "standalone",

        orientation: "any",

        start_url: "/",

        scope: "/",

        icons: [
          {
            src: "/icon-192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },

          {
            src: "/icon-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any",
          },
        ],
      },

      workbox: {
        globPatterns: [
          "**/*.{js,css,html,ico,png,svg,webp,woff2}",
        ],

        cleanupOutdatedCaches: true,

        navigateFallback: "/index.html",

        navigateFallbackDenylist: [
          /^\/api\//,
        ],

        runtimeCaching: [],
      },
    }),
  ],
});
