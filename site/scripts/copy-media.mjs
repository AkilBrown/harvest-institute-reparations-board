import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const siteRoot = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(siteRoot, "..", "..");
const publicMedia = join(siteRoot, "..", "public", "media");

mkdirSync(publicMedia, { recursive: true });

const citiesRoot = join(repoRoot, "cities");
for (const state of readdirSync(citiesRoot, { withFileTypes: true })) {
  if (!state.isDirectory() || state.name.startsWith("_")) continue;
  const stateDir = join(citiesRoot, state.name);
  for (const city of readdirSync(stateDir, { withFileTypes: true })) {
    if (!city.isDirectory()) continue;
    const cityDir = join(stateDir, city.name);
    const dataPath = join(cityDir, "city.json");
    if (!existsSync(dataPath)) continue;
    const data = JSON.parse(readFileSync(dataPath, "utf8"));
    if (data.status !== "published" || !data.slug || !data.video) continue;
    const source = join(cityDir, data.video);
    if (!existsSync(source)) {
      throw new Error(`Missing city video: ${source}`);
    }
    cpSync(source, join(publicMedia, `${data.slug}.mp4`));
  }
}

const pilotSource = join(repoRoot, "pilot", "harvest-pilot-web.mp4");
if (!existsSync(pilotSource)) {
  throw new Error(`Missing pilot video: ${pilotSource}`);
}
cpSync(pilotSource, join(publicMedia, "pilot.mp4"));

console.log("Copied city and pilot videos into site/public/media");
