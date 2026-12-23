// Checks data/flags.json against data/characteristics.json and the SVG files.
// Run with: npm run validate   (Node 22.18 or later, no install needed)
import { existsSync, readdirSync, readFileSync } from "node:fs";

type Emblem = { id: string; count: number; partOf?: string };
type Flag = {
  code: string;
  name: string;
  kind: "country" | "territory" | "other"; // other: Antarctica and disputed areas
  territoryOf?: string;
  shape: "rectangle" | "square" | "double-pennant";
  proportions: string | null; // height:width
  layout: string[];
  stripes: { direction: "horizontal" | "vertical" | "diagonal"; count: number } | null;
  colours: string[];
  emblems: Emblem[];
  note?: string;
};

const root = new URL("../", import.meta.url);
const load = (path: string) => JSON.parse(readFileSync(new URL(path, root), "utf8"));
const flags: Flag[] = load("data/flags.json");
const known = load("data/characteristics.json");
const errors: string[] = [];
const seen = new Set<string>();

for (const flag of flags) {
  const fail = (message: string) => errors.push(`${flag.code}: ${message}`);
  if (seen.has(flag.code)) {
    fail("duplicate code");
  }
  seen.add(flag.code);

  for (const id of flag.layout) {
    if (!(id in known.layouts)) {
      fail(`unknown layout "${id}"`);
    }
  }
  for (const id of flag.colours) {
    if (!(id in known.colours)) {
      fail(`unknown colour "${id}"`);
    }
  }
  for (const { id, count, partOf } of flag.emblems) {
    if (!(id in known.emblems)) {
      fail(`unknown emblem "${id}"`);
    }
    if (!Number.isInteger(count) || count < 1) {
      fail(`bad count for "${id}"`);
    }
    if (partOf && !flag.emblems.some((e) => e.id === partOf)) {
      fail(`"${id}" is part of missing "${partOf}"`);
    }
  }
  if (flag.layout.length === 0) {
    fail("no layout");
  }
  if (flag.colours.length === 0) {
    fail("no colours");
  }
  if ((flag.kind === "territory") !== Boolean(flag.territoryOf)) {
    fail("kind and territoryOf disagree");
  }

  const expected =
    flag.stripes &&
    (flag.stripes.direction === "diagonal" ? "diagonal" : `${flag.stripes.direction}-stripes`);
  if (expected && !flag.layout.includes(expected)) {
    fail(`stripes need layout "${expected}"`);
  }
  if (!expected && flag.layout.some((id) => id.endsWith("-stripes"))) {
    fail("striped layout without a stripe count");
  }

  const svg = new URL(`public/flags/${flag.code}.svg`, root);
  if (!existsSync(svg)) {
    fail("missing SVG");
    continue;
  }
  const box = readFileSync(svg, "utf8")
    .match(/viewBox="([^"]+)"/)?.[1]
    .trim()
    .split(/[\s,]+/)
    .map(Number);
  if (!box) {
    fail("SVG has no viewBox");
  } else if (flag.proportions) {
    const [height, width] = flag.proportions.split(":").map(Number);
    if (Math.abs(box[3] / box[2] - height / width) > 0.005) {
      fail(`proportions ${flag.proportions} do not match the SVG`);
    }
  } else if (flag.shape !== "double-pennant") {
    fail("missing proportions");
  }
}

for (const file of readdirSync(new URL("public/flags/", root))) {
  if (file.endsWith(".svg") && !seen.has(file.slice(0, -4))) {
    errors.push(`${file}: image has no entry in flags.json`);
  }
}

if (errors.length > 0) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`${flags.length} flags are valid.`);
