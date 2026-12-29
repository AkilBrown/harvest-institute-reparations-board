# Brand and Palette: Black, Green, Red, with Cocoa Butter Brown and Deep Copper

Expands [`design/design-system.md`](design-system.md). Palette approved Dec 29, 2026. Campaign and infographic layouts: [`design/infographic-angles.md`](infographic-angles.md).

## Direction

- Base: the Black American / African-American flag colors, **black, green and red**, as already stated in the repo.
- Update: **cocoa butter brown and deep copper replace white areas** in the logo and materials.
- Feel: dignified, warm and modern.

## Meaning (from the repo)

- **Red:** blood shed for freedom, sacrifice, life
- **Black:** resilience, pride, people, strength
- **Green:** growth, hope, natural wealth, land
- **Cocoa butter brown / deep copper:** warm metallic tone for backgrounds, accents and balance

## Palette

The red and green values are the ones already in [`frameworks/operational-framework.md`](../frameworks/operational-framework.md). The cocoa butter and copper values are approved. None of these are official flag standards.

| Role | Name | Hex | Use |
|---|---|---|---|
| Primary | Black | `#000000` | Text, outlines, flag stripe |
| Primary | Red | `#C8102E` | Flag stripe, emphasis, headers |
| Primary | Green | `#006B3F` | Flag stripe, growth/land themes |
| Replacement for white | Cocoa butter brown | `#E3C39A` | Page and slide backgrounds, light logo areas |
| Replacement for white (deeper) | Cocoa butter, deeper | `#D9B48F` | Alternate light background, panels |
| Metallic accent | Copper | `#B87333` | Rules, borders, icon details |
| Metallic accent | Deep copper | `#8C4A2F` | Dark accents, secondary headings |
| Dark metallic | Dark copper | `#5A2E1E` | Dark backgrounds, footer bands |

## Contrast and accessibility

Contrast ratios were calculated with the WCAG 2.x formula. AA needs 4.5:1 for normal text and 3:1 for large text and graphics.

| Foreground on background | Ratio | Result |
|---|---|---|
| Black on cocoa butter `#E3C39A` | 12.54:1 | Passes AA and AAA |
| Dark copper `#5A2E1E` on cocoa butter `#E3C39A` | 6.80:1 | Passes AA |
| Red `#C8102E` on cocoa butter `#E3C39A` | 3.51:1 | Large text and graphics only |
| Green `#006B3F` on cocoa butter `#E3C39A` | 3.95:1 | Large text and graphics only |
| White on red `#C8102E` | 5.88:1 | Passes AA |
| White on green `#006B3F` | 6.61:1 | Passes AA |
| White on deep copper `#8C4A2F` | 6.70:1 | Passes AA |
| Cocoa butter `#E3C39A` on dark copper `#5A2E1E` | 6.80:1 | Passes AA |
| Black on copper `#B87333` | 5.54:1 | Passes AA |
| White on copper `#B87333` | 3.79:1 | Large text only |
| Red on green, or green on red | 1.12:1 | Do not combine for text |

**Rules**
- Body text on cocoa butter backgrounds: use black or dark copper.
- Red and green on cocoa butter: use only for large headings, rules, icons or blocks, not small text.
- Text on red or green blocks: use white, or cocoa butter if it passes. Cocoa butter on red is 3.51:1, so large text only.
- Don't rely on color alone to carry meaning. Add labels or patterns.

## Logo guidance

- Keep the black, green and red flag structure.
- Fill areas that were white with cocoa butter brown; use deep copper for outlines, fine detail or metallic accents.
- Prepare versions: full color on cocoa butter, full color on dark copper, one-color black, and one-color cocoa butter for dark backgrounds.
- Keep clear space around the logo and test it at small sizes (favicon, social avatar).

## Collateral guidance

| Item | Background | Text | Accents |
|---|---|---|---|
| Documents and reports | Cocoa butter `#E3C39A` or deeper `#D9B48F` | Black | Red and green header bars; copper rules |
| Slide decks | Cocoa butter, with dark copper section dividers | Black on light; cocoa butter on dark copper | Red and green blocks with white text |
| Social graphics | Cocoa butter or black | Black or cocoa butter | Red, green, copper |
| GitHub README assets | Cocoa butter | Black | Copper borders |

## Campaign and infographic notes

The three treaty-language and data notes are ready-made hooks for images and infographics. Full layouts, copy and palette pairings are in [`design/infographic-angles.md`](infographic-angles.md); the source text is in [`research/1866-treaty-clauses.md`](../research/1866-treaty-clauses.md#language-notes-for-marketing-images-and-infographics).

- **Split-panel "summary vs. exact wording":** left panel in deeper cocoa butter `#D9B48F` with the common summary in dark copper `#5A2E1E`; right panel in cocoa butter `#E3C39A` with the exact quote in black, and the key phrase underlined with a copper `#B87333` rule.
- **Big-number cards:** black `#000000` background, cocoa butter numerals, red `#C8102E` or green `#006B3F` label bars with white text.
- Body text stays black (or dark copper) on cocoa butter. Red and green are for large headings, bars and icons only on cocoa butter.

## Assets

- [`design/design-system.md`](design-system.md) refers to a conversation-generated logo and palette graphic. When those files are uploaded, store them under `design/assets/`.
