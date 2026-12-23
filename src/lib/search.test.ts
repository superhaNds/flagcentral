import { expect, test } from "vitest";
import { type Flag, flagByCode, flags } from "./data";
import { type Filters, matches, readFilters, similarFlags, writeFilters } from "./search";

const none: Filters = {
  text: "",
  colours: [],
  layouts: [],
  emblems: [],
  stripes: null,
  onlyColours: false,
};
const find = (filters: Partial<Filters>) =>
  flags.filter((flag) => matches(flag, { ...none, ...filters })).map((flag) => flag.code);

test("no filters shows every flag", () => {
  expect(find({})).toHaveLength(250);
});

test("search ignores accents and case", () => {
  expect(find({ text: "cote d" })).toEqual(["ci"]);
});

test("filters combine", () => {
  expect(find({ layouts: ["nordic-cross"], colours: ["yellow"] }).sort()).toEqual(["ax", "se"]);
});

test("symbols inside a coat of arms are found", () => {
  expect(find({ emblems: ["cactus"] })).toContain("mx");
});

test("only these colours leaves out flags with more", () => {
  const colours = ["red", "white"];
  expect(find({ colours })).toContain("fr");
  expect(find({ colours, onlyColours: true })).not.toContain("fr");
  expect(find({ colours, onlyColours: true })).toContain("jp");
});

test("6+ stripes", () => {
  expect(find({ stripes: "6+" }).sort()).toEqual(["gr", "lr", "my", "ug", "um", "us", "uy", "zw"]);
});

test("filters survive a round trip through the address bar", () => {
  const filters: Filters = {
    text: "a",
    colours: ["red"],
    layouts: [],
    emblems: ["star"],
    stripes: "6+",
    onlyColours: true,
  };
  expect(readFilters(new URLSearchParams(writeFilters(filters).toString()))).toEqual(filters);
});

test("similar flags starts with the closest match", () => {
  expect(similarFlags(flagByCode.get("id") as Flag, flags, 1)[0].code).toBe("mc");
});
