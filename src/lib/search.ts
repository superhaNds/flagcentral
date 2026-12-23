import { type Flag, type Group, idsIn } from "./data";

export type Filters = {
  text: string;
  stripes: string | null; // "2" to "5", or "6+"
  onlyColours: boolean; // the flag has the chosen colours and no others
} & Record<Group, string[]>;

export const stripeOptions = ["2", "3", "4", "5", "6+"];
const groups: Group[] = ["colours", "layouts", "emblems"];

const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();

function matchesStripes(flag: Flag, stripes: string): boolean {
  const count = flag.stripes?.count ?? 0;
  if (stripes === "6+") {
    return count >= 6;
  }
  return count === Number(stripes);
}

export function matches(flag: Flag, filters: Filters): boolean {
  if (!plain(flag.name).includes(plain(filters.text))) {
    return false;
  }
  if (filters.stripes && !matchesStripes(flag, filters.stripes)) {
    return false;
  }
  if (
    filters.onlyColours &&
    filters.colours.length > 0 &&
    flag.colours.length !== filters.colours.length
  ) {
    return false;
  }
  return groups.every((group) => {
    const ids = idsIn(flag, group);
    return filters[group].every((id) => ids.includes(id));
  });
}

export function readFilters(params: URLSearchParams): Filters {
  const list = (key: string) => params.get(key)?.split(",").filter(Boolean) ?? [];
  const stripes = params.get("stripes")?.replace(" ", "+") ?? null;
  return {
    text: params.get("q") ?? "",
    colours: list("colours"),
    layouts: list("layouts"),
    emblems: list("emblems"),
    stripes: stripes && stripeOptions.includes(stripes) ? stripes : null,
    onlyColours: params.get("only") === "1",
  };
}

export function writeFilters(filters: Filters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.text) {
    params.set("q", filters.text);
  }
  for (const group of groups) {
    if (filters[group].length > 0) {
      params.set(group, filters[group].join(","));
    }
  }
  if (filters.stripes) {
    params.set("stripes", filters.stripes);
  }
  if (filters.onlyColours) {
    params.set("only", "1");
  }
  return params;
}

/** Flags that share the most characteristics with this one, best first. */
export function similarFlags(flag: Flag, all: Flag[], limit: number): Flag[] {
  const traits = (f: Flag) =>
    new Set([
      ...groups.flatMap((group) => idsIn(f, group).map((id) => `${group}:${id}`)),
      `stripes:${f.stripes?.direction}:${f.stripes?.count}`,
    ]);
  const own = traits(flag);
  return all
    .filter((other) => other.code !== flag.code)
    .map((other) => {
      const theirs = traits(other);
      const shared = own.intersection(theirs).size;
      return { other, score: shared / own.union(theirs).size };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ other }) => other);
}
