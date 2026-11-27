// Plain Vite config for TanStack Start (no hosting-specific wrapper).
//   dev:   vite dev            → http://localhost:8080
//   build: vite build          → Node server in .output (Railway / Docker / `npm start`)
//          NITRO_PRESET=cloudflare-module vite build   → Cloudflare Workers instead
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { nitro } from "nitro/vite";
import viteReact from "@vitejs/plugin-react";

export default defineConfig(({ command }) => ({
  plugins: [
    tailwindcss(),
    tsConfigPaths({ projects: ["./tsconfig.json"] }),
    tanstackStart({
      // Server-only modules must never end up in the browser bundle.
      importProtection: {
        behavior: "error",
        client: { files: ["**/server/**"], specifiers: ["server-only"] },
      },
      // Bundled server entry: src/server.ts (SSR error wrapper).
      server: { entry: "server" },
    }),
    // Server output for production builds; the preset can be overridden with NITRO_PRESET.
    ...(command === "build" ? [nitro({ preset: process.env.NITRO_PRESET || "node-server" })] : []),
    viteReact(),
  ],
  resolve: {
    alias: { "@": `${process.cwd()}/src` },
    dedupe: [
      "react",
      "react-dom",
      "react/jsx-runtime",
      "react/jsx-dev-runtime",
      "@tanstack/react-query",
      "@tanstack/query-core",
    ],
  },
  optimizeDeps: {
    include: [
      "react",
      "react-dom",
      "react-dom/client",
      "react/jsx-runtime",
      "react/jsx-dev-runtime",
    ],
  },
  server: { host: "::", port: 8080 },
}));
