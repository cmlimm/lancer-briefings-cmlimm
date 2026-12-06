import { defineConfig, type Plugin, searchForWorkspaceRoot } from "vite";
import vue from "@vitejs/plugin-vue";
import vueDevTools from 'vite-plugin-vue-devtools'
import viteCompression from "vite-plugin-compression";
import path from "path";
import fs from "fs";

const githubPagesSpaFallback = (): Plugin => {
  let outDir = "dist";
  return {
    name: "github-pages-spa-fallback",
    apply: "build",
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      fs.copyFileSync(
        path.join(outDir, "index.html"),
        path.join(outDir, "404.html"),
      );
    },
  };
};

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    vueDevTools(),
    viteCompression({
      algorithm: "brotliCompress",
    }),
    githubPagesSpaFallback(),
  ],
  base: "/lancer-briefings-cmlimm/",
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  optimizeDeps: {
    include: [
      "@massif/dustgrave-data",
      "@massif/ktb-data",
      "@massif/lancer-data",
      "@massif/long-rim-data",
      "@massif/osr-data",
      "@massif/ows-data",
      "@massif/sotw-data",
      "@massif/ssmr-data",
      "@massif/wallflower-data",
      ],
  },
  build: {
    sourcemap: true,
    cssCodeSplit: true,
    reportCompressedSize: true,
  },
  json: {
    namedExports: true,
  },
  css: {
    devSourcemap: true,
  },
  server: {
    fs: {
      strict: false,
    },
  },
});
