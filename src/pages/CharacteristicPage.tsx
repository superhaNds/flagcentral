import { Link, useParams } from "react-router";
import { FlagGrid } from "../components/FlagGrid";
import { flags, type Group, idsIn, knowledge } from "../lib/data";
import { NotFoundPage } from "./NotFoundPage";

export function CharacteristicPage() {
  const { group = "", id = "" } = useParams();
  if (!Object.hasOwn(knowledge, group) || !Object.hasOwn(knowledge[group as Group], id)) {
    return <NotFoundPage />;
  }

  const item = knowledge[group as Group][id];
  const found = flags.filter((flag) => idsIn(flag, group as Group).includes(id));
  return (
    <>
      <title>{`${item.name} | flagcentral`}</title>
      <Link to="/characteristics" className="font-medium underline underline-offset-4">
        All characteristics
      </Link>
      <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">{item.name}</h1>
      {item.description && (
        <p className="mt-2 max-w-prose text-lg text-muted">{item.description}</p>
      )}
      <div className="mt-6 mb-6 flex flex-wrap items-center gap-x-6 gap-y-2">
        <p className="font-medium">
          {found.length} {found.length === 1 ? "flag" : "flags"}
        </p>
        <Link to={`/?${group}=${id}`} className="font-medium underline underline-offset-4">
          Narrow this down
        </Link>
      </div>
      <FlagGrid flags={found} />
    </>
  );
}
