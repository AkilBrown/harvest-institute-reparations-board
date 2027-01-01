import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parseMarkdownTables, repoRoot } from "./content.mjs";

function read(relPath) {
  return readFileSync(join(repoRoot, relPath), "utf8");
}

function requireMatch(markdown, pattern, label) {
  const match = markdown.match(pattern);
  if (!match) {
    throw new Error(`Could not read ${label} from repo files`);
  }
  return match;
}

function clean(value) {
  return String(value || "")
    .replace(/\*\*/g, "")
    .replace(/`/g, "")
    .trim();
}

export function loadHomeStats() {
  const dashboard = read("board/chair-living-dashboard.md");
  const renovation = read("frameworks/economic/southern-district-renovation.md");
  const genealogy = read("board/directors/genealogical-research-update.md");
  const clauses = read("research/1866-treaty-clauses.md");
  const treasurer = read("board/directors/treasurer-reparations-scale-estimate.md");

  const gao = requireMatch(
    dashboard,
    /GAO living Freedmen descendants \(2022\):\s*([0-9,]+)\s*[–-]\s*([0-9,]+)/,
    "GAO descendant range",
  );
  const gaoDawes = requireMatch(
    clauses,
    /GAO counted \*\*([0-9,]+) Freedmen on the Dawes Rolls in 1907\*\*/,
    "1907 Dawes Freedmen count",
  );

  const tables = parseMarkdownTables(renovation);
  const portfolio = tables.find((table) =>
    table.headers.some((header) => header.toLowerCase().includes("portfolio segment")),
  );
  if (!portfolio) {
    throw new Error("Could not read the 26-locale portfolio table");
  }
  const totalRow = portfolio.rows.find((row) => clean(row[0]).toLowerCase() === "grand total");
  if (!totalRow) {
    throw new Error("Could not read the portfolio grand total row");
  }

  const perHundred = requireMatch(
    renovation,
    /\$([0-9.]+B) low \/ \$([0-9.]+B) mid \/ \$([0-9.]+B) high\*\* per 100,000 residents/,
    "per-100,000 renovation range",
  );

  const verified = requireMatch(
    dashboard,
    /Genealogical Research \| Schema ready \| ([0-9]+) verified chains/,
    "verified lineage count",
  );
  if (!/have not yet verified a single living claimant/i.test(genealogy)) {
    throw new Error("Genealogy update no longer states that zero living claimants are verified");
  }
  if (!treasurer.includes("146,400") || !treasurer.includes("395,400")) {
    throw new Error("Treasurer estimate is missing the GAO range");
  }

  const acres = clean(totalRow[2]);
  const residents = clean(totalRow[3]);
  const blackShare = clean(totalRow[4]);
  const housing = clean(totalRow[5]);
  const costLow = clean(totalRow[6]);
  const costMid = clean(totalRow[7]);
  const costHigh = clean(totalRow[8]);
  const localeCount = clean(totalRow[1]);

  return {
    cards: [
      {
        id: "gao-descendants",
        value: `${gao[1]}–${gao[2]}`,
        label: "Living Freedmen descendants, 2022 estimate",
        detail: `Modeled from ${gaoDawes[1]} Freedmen on the 1907 Dawes Rolls. This is a demographic estimate, not a verified claimant list.`,
        accent: "red",
        sourceIds: ["gao", "dashboard", "clauses", "treasurer"],
      },
      {
        id: "locales",
        value: localeCount,
        label: "Historically Black locales in MS, AL, GA, FL, NC, SC",
        detail: `${acres} · ${residents} residents · ${blackShare} Black · ${housing} housing units`,
        accent: "green",
        sourceIds: ["renovation"],
      },
      {
        id: "renovation-total",
        value: `${costLow} / ${costMid} / ${costHigh}`,
        label: "Renovation cost for all 26 locales",
        detail: "Low / mid / high. Resident-owned district renovation, not gentrification.",
        accent: "red",
        sourceIds: ["renovation", "dashboard"],
      },
      {
        id: "renovation-per-100k",
        value: `$${perHundred[1]}–$${perHundred[3]}`,
        label: "Renovation cost per 100,000 residents",
        detail: `Low to high. Mid is $${perHundred[2]}.`,
        accent: "green",
        sourceIds: ["renovation", "dashboard"],
      },
      {
        id: "verified-chains",
        value: verified[1],
        label: "Verified lineage chains so far",
        detail: "Genealogical Research has not yet verified a living claimant. The 50-lineage pilot is the next gate.",
        accent: "red",
        sourceIds: ["dashboard", "genealogy"],
      },
      {
        id: "buying-power",
        value: "$2.1 trillion",
        label: "Projected Black buying power, 2026",
        detail: "Nielsen cites the Selig Center for Economic Growth. Buying power is after-tax income available for spending, not wealth.",
        accent: "green",
        sourceIds: ["nielsen"],
      },
    ],
    sources: [
      {
        id: "gao",
        text: "U.S. GAO, Tribal Programs: Information on Freedmen Descendants of the Five Tribes, GAO-26-107118",
        href: "https://files.gao.gov/reports/GAO-26-107118/index.html",
      },
      {
        id: "dashboard",
        text: "board/chair-living-dashboard.md (GAO range, renovation totals, 0 verified chains)",
        href: "https://github.com/AkilBrown/harvest-institute-reparations-board/blob/main/board/chair-living-dashboard.md",
      },
      {
        id: "clauses",
        text: "research/1866-treaty-clauses.md (23,599 Freedmen on the 1907 Dawes Rolls; GAO 2022 range)",
        href: "https://github.com/AkilBrown/harvest-institute-reparations-board/blob/main/research/1866-treaty-clauses.md",
      },
      {
        id: "treasurer",
        text: "board/directors/treasurer-reparations-scale-estimate.md (GAO-26-107118 population base)",
        href: "https://github.com/AkilBrown/harvest-institute-reparations-board/blob/main/board/directors/treasurer-reparations-scale-estimate.md",
      },
      {
        id: "renovation",
        text: "frameworks/economic/southern-district-renovation.md (26 locales; ACS 2024 5-year, Census Gazetteer/TIGERweb, renovation cost model)",
        href: "https://github.com/AkilBrown/harvest-institute-reparations-board/blob/main/frameworks/economic/southern-district-renovation.md",
      },
      {
        id: "genealogy",
        text: "board/directors/genealogical-research-update.md (no verified living claimant yet)",
        href: "https://github.com/AkilBrown/harvest-institute-reparations-board/blob/main/board/directors/genealogical-research-update.md",
      },
      {
        id: "nielsen",
        text: "Nielsen, February 26, 2026: projected Black buying power of $2.1 trillion in 2026, citing the Selig Center for Economic Growth, University of Georgia",
        href: "https://www.nielsen.com/insights/2026/black-influencer-creator-trends/",
      },
    ],
  };
}

export function loadCityStats(city) {
  const home = loadHomeStats();
  const renovation = home.cards.find((card) => card.id === "renovation-total");
  const verified = home.cards.find((card) => card.id === "verified-chains");
  const locales = home.cards.find((card) => card.id === "locales");
  return {
    cards: [
      {
        id: "city-population",
        value: city.population.toLocaleString("en-US"),
        label: `Residents in ${city.district}`,
        detail: `${city.blackShare} Black · ${city.landAreaLabel}`,
        accent: "green",
        sourceIds: ["renovation"],
      },
      {
        id: "city-cost",
        value: city.costRangeLabel,
        label: "Renovation cost range for this locale",
        detail: "Low / mid / high, from the Southern District Renovation Plan.",
        accent: "red",
        sourceIds: ["renovation"],
      },
      renovation,
      locales,
      verified,
    ].filter(Boolean),
    sources: home.sources.filter((source) =>
      ["renovation", "dashboard", "genealogy"].includes(source.id),
    ),
  };
}
