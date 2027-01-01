import { defineConfig } from "astro/config";

const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const previewHost = process.env.VERCEL_URL;

export default defineConfig({
  output: "static",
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
