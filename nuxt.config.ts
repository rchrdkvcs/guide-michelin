import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

export default defineNuxtConfig({
  future: {
    compatibilityVersion: 4,
  },

  srcDir: "app",

  modules: ["@nuxt/eslint", "@nuxt/ui", "@nuxt/image"],

  devtools: {
    enabled: true,
  },

  css: ["~/assets/css/main.css"],

  app: {
    head: {
      htmlAttrs: { lang: "fr" },
      titleTemplate: "%s · Guide MICHELIN",
      meta: [
        { charset: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { property: "og:site_name", content: "Guide MICHELIN" },
        { property: "og:locale", content: "fr_FR" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:site", content: "@michelin_fr" },
      ],
      link: [{ rel: "icon", type: "image/x-icon", href: "/favicon.ico" }],
    },
  },

  routeRules: {
    "/": { prerender: true },
    "/restaurants": { prerender: true },
    "/hotels": { prerender: true },
    "/adventures": { prerender: true },
    "/escape": { prerender: true },
    "/compte": { headers: { "X-Robots-Tag": "noindex" } },
  },

  compatibilityDate: "2025-01-15",

  ui: {
    colorMode: false,
    experimental: {
      componentDetection: true,
    },
  },

  nitro: {
    scanDirs: ["../server"],
    prerender: {
      failOnError: false,
    },
    azure: {
      config: {
        platform: { apiRuntime: "node:22" },
      },
    },
  },

  hooks: {
    // Ship the datasets with the server bundle: hosts such as Azure Functions
    // only receive the build output, not the repository's server/data folder.
    "nitro:init"(nitro) {
      nitro.hooks.hook("compiled", () => {
        const source = join(nitro.options.rootDir, "server/data");
        const target = join(nitro.options.output.serverDir, "data");
        mkdirSync(target, { recursive: true });
        for (const file of readdirSync(source)) {
          writeFileSync(join(target, `${file}.gz`), gzipSync(readFileSync(join(source, file))));
        }
      });
    },
  },

  components: [
    {
      path: "~/components",
      pathPrefix: false,
    },
  ],

  image: {
    // No image uses resizing modifiers, so IPX would only duplicate every file.
    provider: "none",
  },

  vite: {
    optimizeDeps: {
      include: ["@vueuse/core"],
    },
  },

  eslint: false,
});
