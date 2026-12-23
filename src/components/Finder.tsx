import type { ReactNode } from "react";
import { type Flag, type Group, idsIn, knowledge } from "../lib/data";
import { type Filters, matches, stripeOptions } from "../lib/search";
import { Swatch } from "./CharacteristicLink";

type Props = { flags: Flag[]; filters: Filters; onChange: (filters: Filters) => void };

function Chip({
  on,
  disabled,
  onClick,
  children,
}: {
  on: boolean;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      disabled={disabled && !on}
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium transition disabled:opacity-40 ${
        on ? "border-ink bg-ink text-white" : "border-line bg-white enabled:hover:border-ink"
      }`}
    >
      {children}
    </button>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-2 font-display text-lg font-bold">{title}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

export function Finder({ flags, filters, onChange }: Props) {
  // A choice is disabled when adding it would leave no flags.
  const leadsNowhere = (next: Filters) => !flags.some((flag) => matches(flag, next));

  const chips = (group: Group, ids: string[]) =>
    ids.map((id) => {
      const on = filters[group].includes(id);
      const next = {
        ...filters,
        [group]: on ? filters[group].filter((other) => other !== id) : [...filters[group], id],
      };
      return (
        <Chip
          key={id}
          on={on}
          disabled={leadsNowhere({ ...next, onlyColours: false })}
          onClick={() => onChange(next)}
        >
          {group === "colours" && <Swatch id={id} />}
          {knowledge[group][id].name}
        </Chip>
      );
    });

  const mostUsed = (group: Group) => {
    const uses = (id: string) => flags.filter((flag) => idsIn(flag, group).includes(id)).length;
    return Object.keys(knowledge[group]).sort((a, b) => uses(b) - uses(a));
  };
  const symbols = mostUsed("emblems");
  const common = symbols.slice(0, 12);
  const rare = symbols
    .slice(12)
    .sort((a, b) => knowledge.emblems[a].name.localeCompare(knowledge.emblems[b].name));

  return (
    <div className="space-y-6">
      <Section title="Colours">
        {chips("colours", Object.keys(knowledge.colours))}
        <label className="flex w-full items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="size-4 accent-ink"
            checked={filters.onlyColours}
            onChange={(event) => onChange({ ...filters, onlyColours: event.target.checked })}
          />
          Only these colours
        </label>
      </Section>
      <Section title="Number of stripes">
        {stripeOptions.map((option) => {
          const on = filters.stripes === option;
          const next = { ...filters, stripes: on ? null : option };
          return (
            <Chip key={option} on={on} disabled={leadsNowhere(next)} onClick={() => onChange(next)}>
              {option}
            </Chip>
          );
        })}
      </Section>
      <Section title="Layout">{chips("layouts", mostUsed("layouts"))}</Section>
      <Section title="Symbols">
        {chips("emblems", common)}
        <details
          className="w-full"
          open={rare.some((id) => filters.emblems.includes(id)) || undefined}
        >
          <summary className="w-fit py-1 text-sm font-medium underline underline-offset-4">
            More symbols
          </summary>
          <div className="mt-2 flex flex-wrap gap-2">{chips("emblems", rare)}</div>
        </details>
      </Section>
    </div>
  );
}
