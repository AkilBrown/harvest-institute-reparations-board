import { defineConfig } from "astro/config";
import vercel from "@astrojs/vercel";

const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const previewHost = process.env.VERCEL_URL;

export default defineConfig({
  output: "static",
  adapter: vercel(),
  site: productionHost
    ? `https://${productionHost}`
    : previewHost
      ? `https://${previewHost}`
      : "http://localhost:4321",
  trailingSlash: "never",
  vite: {
    server: {
      fs: {
        allow: [".."],
      },
    },
  },
});
