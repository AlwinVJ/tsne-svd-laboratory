import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(({ mode }) => {
  // Support configurable base path for GitHub Pages or custom domain
  const basePath = process.env["BASE_PATH"] || "/";

  return {
    base: basePath,
    plugins: [
      tailwindcss(),
      tanstackStart({
        server: { entry: "server" },
        prerender: {
          enabled: true,
          crawlLinks: true,
        },
      }),
      viteReact(),
    ],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
      dedupe: [
        "react",
        "react-dom",
        "react/jsx-runtime",
        "react/jsx-dev-runtime",
        "@tanstack/react-query",
        "@tanstack/query-core",
        "@tanstack/react-router",
      ],
    },
  };
});
