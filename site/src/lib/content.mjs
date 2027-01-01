import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

function findRepoRoot(start) {
  const starts = [start, process.cwd()];
  for (const origin of starts) {
    let dir = origin;
    for (let i = 0; i < 8; i += 1) {
      if (existsSync(join(dir, "frameworks", "economic", "southern-district-renovation.md"))) {
        return dir;
      }
      const parent = dirname(dir);
      if (parent === dir) break;
      dir = parent;
    }
  }
  throw new Error("Could not find the Harvest Institute repository root");
}

export const repoRoot = findRepoRoot(here);
export const githubRepo = "https://github.com/AkilBrown/harvest-institute-reparations-board";

function read(relPath) {
  return readFileSync(join(repoRoot, relPath), "utf8");
}

function splitRow(line) {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

function isDivider(line) {
  return /^\|?\s*:?-{3,}/.test(line.trim());
}

export function parseMarkdownTables(markdown) {
  const lines = markdown.split(/\r?\n/);
  const tables = [];
  for (let i = 0; i < lines.length; i += 1) {
    if (!lines[i].trim().startsWith("|")) continue;
    if (i + 1 >= lines.length || !isDivider(lines[i + 1])) continue;
    const headers = splitRow(lines[i]);
    const rows = [];
    i += 2;
    while (i < lines.length && lines[i].trim().startsWith("|")) {
      rows.push(splitRow(lines[i]));
      i += 1;
    }
    i -= 1;
    tables.push({ headers, rows });
  }
  return tables;
}

function cleanCell(value) {
  return value.replace(/\*\*/g, "").replace(/`/g, "").trim();
}

export function loadFrameworkLocales() {
  const markdown = read("frameworks/economic/southern-district-renovation.md");
  const tables = parseMarkdownTables(markdown);
  const locales = [];

  for (const table of tables) {
    const headers = table.headers.map((header) => header.toLowerCase());
    const cityIdx = headers.findIndex((header) => header.includes("city, state"));
    if (cityIdx === -1) continue;
    const districtIdx = headers.findIndex((header) => header.includes("district"));
    const historyIdx = headers.findIndex((header) => header.includes("historical"));
    const costIdx = headers.findIndex((header) => header.includes("renovation cost"));
    const areaIdx = headers.findIndex((header) => header.includes("land area"));
    const popIdx = headers.findIndex((header) => header === "pop." || header.includes("pop"));
    const blackIdx = headers.findIndex((header) => header.includes("black"));
    const housingIdx = headers.findIndex((header) => header.includes("housing"));

    for (const row of table.rows) {
      const number = cleanCell(row[0] || "");
      if (!/^\d+$/.test(number)) continue;
      const cityState = cleanCell(row[cityIdx] || "");
      const district = districtIdx >= 0 ? cleanCell(row[districtIdx] || "") : cityState;
      locales.push({
        number: Number(number),
        cityState,
        district,
        landArea: areaIdx >= 0 ? cleanCell(row[areaIdx] || "") : "",
        population: popIdx >= 0 ? cleanCell(row[popIdx] || "") : "",
        blackShare: blackIdx >= 0 ? cleanCell(row[blackIdx] || "") : "",
        housingUnits: housingIdx >= 0 ? cleanCell(row[housingIdx] || "") : "",
        costRange: costIdx >= 0 ? cleanCell(row[costIdx] || "") : "",
        history: historyIdx >= 0 ? cleanCell(row[historyIdx] || "") : "",
        kind: districtIdx >= 0 ? "large-city-district" : "majority-black-city",
      });
    }
  }

  return locales;
}

export function loadPublishedCities() {
  const citiesRoot = join(repoRoot, "cities");
  const cities = [];
  for (const state of readdirSync(citiesRoot, { withFileTypes: true })) {
    if (!state.isDirectory() || state.name.startsWith("_")) continue;
    const stateDir = join(citiesRoot, state.name);
    for (const folder of readdirSync(stateDir, { withFileTypes: true })) {
      if (!folder.isDirectory()) continue;
      const cityDir = join(stateDir, folder.name);
      const dataPath = join(cityDir, "city.json");
      if (!existsSync(dataPath)) continue;
      const data = JSON.parse(readFileSync(dataPath, "utf8"));
      if (data.status !== "published") continue;
      const readme = existsSync(join(cityDir, "README.md"))
        ? readFileSync(join(cityDir, "README.md"), "utf8")
        : "";
      const directors = existsSync(join(cityDir, "directors.md"))
        ? readFileSync(join(cityDir, "directors.md"), "utf8")
        : "";
      cities.push({
        ...data,
        folder: `cities/${state.name}/${folder.name}`,
        readme,
        directors,
        videoSrc: `/media/${data.slug}.mp4`,
        githubUrl: `${githubRepo}/tree/main/cities/${state.name}/${folder.name}`,
      });
    }
  }
  return cities.sort((a, b) => a.slug.localeCompare(b.slug));
}

function localeKey(cityState, district) {
  return `${cityState}::${district}`.toLowerCase();
}

export function loadComingNext(publishedCities) {
  const published = new Set(
    publishedCities.map((city) =>
      localeKey(`${city.city}, ${city.stateAbbr}`, city.district),
    ),
  );
  return loadFrameworkLocales().filter(
    (locale) => !published.has(localeKey(locale.cityState, locale.district)),
  );
}

export function loadDirectorStatus() {
  const markdown = read("board/chair-living-dashboard.md");
  const tables = parseMarkdownTables(markdown);
  const table = tables.find((item) =>
    item.headers.some((header) => header.toLowerCase() === "director"),
  );
  if (!table) return [];
  return table.rows.map((row) => ({
    director: cleanCell(row[0] || ""),
    status: cleanCell(row[1] || ""),
    deliverable: cleanCell(row[2] || ""),
    nextAction: cleanCell(row[3] || ""),
  }));
}

export function loadDirectorFiles() {
  const dir = join(repoRoot, "board", "directors");
  return readdirSync(dir)
    .filter((name) => name.endsWith(".md"))
    .sort()
    .map((name) => {
      const markdown = readFileSync(join(dir, name), "utf8");
      const title = (markdown.match(/^#\s+(.+)$/m) || [, name])[1];
      return {
        name,
        title,
        githubUrl: `${githubRepo}/blob/main/board/directors/${name}`,
      };
    });
}

export function loadDashboardMeta() {
  const markdown = read("board/chair-living-dashboard.md");
  const updated = (markdown.match(/\*\*Last updated:\*\*\s*(.+)/) || [, ""])[1].trim();
  return { updated, githubUrl: `${githubRepo}/blob/main/board/chair-living-dashboard.md` };
}

export function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function renderMarkdown(markdown) {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const html = [];
  let listType = null;

  const closeList = () => {
    if (listType) {
      html.push(listType === "ol" ? "</ol>" : "</ul>");
      listType = null;
    }
  };

  const inline = (text) =>
    escapeHtml(text)
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/`([^`]+)`/g, "<code>$1</code>");

  for (const raw of lines) {
    const line = raw.trimEnd();
    if (!line.trim()) {
      closeList();
      continue;
    }
    if (line.startsWith("# ")) {
      closeList();
      html.push(`<h1>${inline(line.slice(2))}</h1>`);
      continue;
    }
    if (line.startsWith("## ")) {
      closeList();
      html.push(`<h2>${inline(line.slice(3))}</h2>`);
      continue;
    }
    if (line.startsWith("### ")) {
      closeList();
      html.push(`<h3>${inline(line.slice(4))}</h3>`);
      continue;
    }
    if (/^\d+\.\s+/.test(line.trim())) {
      if (listType !== "ol") {
        closeList();
        html.push("<ol>");
        listType = "ol";
      }
      html.push(`<li>${inline(line.trim().replace(/^\d+\.\s+/, ""))}</li>`);
      continue;
    }
    if (/^[-*]\s+/.test(line.trim())) {
      if (listType !== "ul") {
        closeList();
        html.push("<ul>");
        listType = "ul";
      }
      html.push(`<li>${inline(line.trim().replace(/^[-*]\s+/, ""))}</li>`);
      continue;
    }
    if (line.trim().startsWith("|")) {
      continue;
    }
    closeList();
    html.push(`<p>${inline(line.trim())}</p>`);
  }
  closeList();
  return html.join("\n");
}

export function extractSection(markdown, heading) {
  const pattern = new RegExp(`^## ${heading}\\s*$`, "m");
  const match = markdown.match(pattern);
  if (!match || match.index === undefined) return "";
  const start = match.index + match[0].length;
  const rest = markdown.slice(start);
  const next = rest.search(/^## /m);
  return (next === -1 ? rest : rest.slice(0, next)).trim();
}
