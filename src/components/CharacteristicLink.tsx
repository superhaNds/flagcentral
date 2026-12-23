import { Link } from "react-router";
import { type Group, knowledge, swatches } from "../lib/data";

export function Swatch({ id }: { id: string }) {
  return (
    <span
      className="size-4 shrink-0 rounded-full border border-ink/30"
      style={{ background: swatches[id] }}
    />
  );
}

export function CharacteristicLink({
  group,
  id,
  count,
}: {
  group: Group;
  id: string;
  count?: number;
}) {
  return (
    <Link
      to={`/characteristics/${group}/${id}`}
      className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 font-medium hover:border-ink"
    >
      {group === "colours" && <Swatch id={id} />}
      {knowledge[group][id].name}
      {count !== undefined && <span className="text-muted tabular-nums">{count}</span>}
    </Link>
  );
}
