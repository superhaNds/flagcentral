import { CharacteristicLink } from "../components/CharacteristicLink";
import { flags, type Group, groupNames, idsIn, knowledge } from "../lib/data";

const symbolGroups: Record<string, string> = {
  sky: "Sky",
  animal: "Animals",
  plant: "Plants",
  object: "Objects",
  people: "People",
  nature: "Places and nature",
  shape: "Shapes and patterns",
  heraldry: "Arms and other flags",
  text: "Writing",
};

const countOf = (group: Group, id: string) =>
  flags.filter((flag) => idsIn(flag, group).includes(id)).length;

function List({ group, ids }: { group: Group; ids: string[] }) {
  const sorted = ids
    .map((id) => ({ id, count: countOf(group, id) }))
    .sort((a, b) => b.count - a.count);
  return (
    <ul className="flex flex-wrap gap-2">
      {sorted.map(({ id, count }) => (
        <li key={id}>
          <CharacteristicLink group={group} id={id} count={count} />
        </li>
      ))}
    </ul>
  );
}

export function CharacteristicsPage() {
  return (
    <>
      <title>Characteristics | flagcentral</title>
      <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">What flags are made of</h1>
      <p className="mt-2 max-w-prose text-lg text-muted">
        The number shows how many of the {flags.length} flags have it.
      </p>
      {(["colours", "layouts"] as const).map((group) => (
        <section key={group} className="mt-10">
          <h2 className="mb-4 text-2xl font-bold">{groupNames[group]}</h2>
          <List group={group} ids={Object.keys(knowledge[group])} />
        </section>
      ))}
      <section className="mt-10">
        <h2 className="mb-4 text-2xl font-bold">{groupNames.emblems}</h2>
        <div className="grid gap-8 md:grid-cols-2">
          {Object.entries(symbolGroups).map(([key, title]) => (
            <div key={key}>
              <h3 className="mb-3 text-lg font-bold">{title}</h3>
              <List
                group="emblems"
                ids={Object.keys(knowledge.emblems).filter(
                  (id) => knowledge.emblems[id].group === key,
                )}
              />
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
