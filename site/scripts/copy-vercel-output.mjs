import { cpSync, existsSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const siteRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = join(siteRoot, "..");
const source = join(siteRoot, ".vercel", "output");
const destination = join(repoRoot, ".vercel", "output");

if (!existsSync(source)) {
  throw new Error(`Missing Vercel adapter output at ${source}`);
}

if (source !== destination) {
  rmSync(destination, { recursive: true, force: true });
  cpSync(source, destination, { recursive: true });
}

console.log("Copied Vercel adapter output to the repository root");
