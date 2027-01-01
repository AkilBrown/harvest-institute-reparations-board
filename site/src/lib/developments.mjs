import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { extractSection, renderMarkdown, repoRoot } from "./content.mjs";

const SKIP = new Set(["readme.md", "_template.md"]);

function parseFrontmatter(markdown) {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    throw new Error("Development file is missing frontmatter");
  }
  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const idx = line.indexOf(":");
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    const value = line.slice(idx + 1).trim().replace(/^["']|["']$/g, "");
    data[key] = value;
  }
  return { data, body: match[2] };
}

function requireField(data, key, file) {
  if (!data[key]) {
    throw new Error(`Development ${file} is missing ${key}`);
  }
  return data[key];
}

export function loadDevelopments() {
  const dir = join(repoRoot, "developments");
  const items = [];
  for (const name of readdirSync(dir)) {
    if (!name.endsWith(".md") || SKIP.has(name.toLowerCase())) continue;
    const markdown = readFileSync(join(dir, name), "utf8");
    const { data, body } = parseFrontmatter(markdown);
    const sourceUrl = requireField(data, "source_url", name);
    if (!/^https?:\/\//.test(sourceUrl)) {
      throw new Error(`Development ${name} needs a working source_url`);
    }
    items.push({
      slug: name.replace(/\.md$/, ""),
      title: requireField(data, "title", name),
      date: requireField(data, "date", name),
      location: requireField(data, "location", name),
      state: requireField(data, "state", name),
      who: requireField(data, "who", name),
      category: requireField(data, "category", name),
      sourceUrl,
      happening: extractSection(body, "What's happening"),
      mission: extractSection(body, "How it adds to the Harvest Institute mission"),
      centralize: extractSection(body, "How it could centralize toward the Institute's goals"),
      happeningHtml: renderMarkdown(extractSection(body, "What's happening")),
      missionHtml: renderMarkdown(extractSection(body, "How it adds to the Harvest Institute mission")),
      centralizeHtml: renderMarkdown(
        extractSection(body, "How it could centralize toward the Institute's goals"),
      ),
    });
  }
  return items.sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
}
