import characteristics from "../../data/characteristics.json";
import flagData from "../../data/flags.json";

export type Emblem = { id: string; count: number; partOf?: string };
export type Flag = {
  code: string;
  name: string;
  kind: "country" | "territory" | "other";
  territoryOf?: string;
  shape: string;
  proportions: string | null;
  layout: string[];
  stripes: { direction: string; count: number } | null;
  colours: string[];
  emblems: Emblem[];
  note?: string;
};
export type Characteristic = { name: string; description?: string; group?: string };
export type Group = "colours" | "layouts" | "emblems";

export const flags = (flagData as Flag[]).toSorted((a, b) => a.name.localeCompare(b.name, "en"));
export const flagByCode = new Map(flags.map((flag) => [flag.code, flag]));
export const knowledge: Record<Group, Record<string, Characteristic>> = characteristics;

export const groupNames: Record<Group, string> = {
  colours: "Colours",
  layouts: "Layouts",
  emblems: "Symbols",
};

export const swatches: Record<string, string> = {
  red: "#d62839",
  orange: "#f3872f",
  yellow: "#ffd23f",
  green: "#16834a",
  blue: "#2458b8",
  white: "#ffffff",
  black: "#16181d",
};

export const flagImage = (code: string) => `/flags/${code}.svg`;

/** The ids a flag has in one group. Symbols include those inside a coat of arms. */
export function idsIn(flag: Flag, group: Group): string[] {
  if (group === "colours") {
    return flag.colours;
  }
  if (group === "layouts") {
    return flag.layout;
  }
  return [...new Set(flag.emblems.map((emblem) => emblem.id))];
}

export function randomFlag(except?: string): Flag {
  const pool = flags.filter((flag) => flag.code !== except);
  return pool[Math.floor(Math.random() * pool.length)];
}
