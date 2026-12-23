import type { ReactNode } from "react";
import { Link, useParams } from "react-router";
import { CharacteristicLink } from "../components/CharacteristicLink";
import { FlagGrid } from "../components/FlagGrid";
import { RandomButton } from "../components/RandomButton";
import { WavingFlag } from "../components/WavingFlag";
import { flagByCode, flags, idsIn } from "../lib/data";
import { similarFlags } from "../lib/search";
import { NotFoundPage } from "./NotFoundPage";

function Row({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <dt className="mb-2 font-display text-lg font-bold">{title}</dt>
      <dd className="flex flex-wrap gap-2">{children}</dd>
    </div>
  );
}

export function FlagPage() {
  const flag = flagByCode.get(useParams().code ?? "");
  if (!flag) {
    return <NotFoundPage />;
  }

  const parent = flag.territoryOf && flagByCode.get(flag.territoryOf);
  const symbols = idsIn(flag, "emblems");
  return (
    <>
      <title>{`${flag.name} | flagcentral`}</title>
      <WavingFlag key={flag.code} flag={flag} />
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">{flag.name}</h1>
          {parent && (
            <p className="mt-1 text-lg text-muted">
              Territory of{" "}
              <Link to={`/flag/${parent.code}`} className="underline underline-offset-4">
                {parent.name}
              </Link>
            </p>
          )}
        </div>
        <RandomButton>Show me another</RandomButton>
      </div>
      {flag.note && <p className="mt-4 max-w-prose text-muted">{flag.note}</p>}
      <dl className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <Row title="Colours">
          {flag.colours.map((id) => (
            <CharacteristicLink key={id} group="colours" id={id} />
          ))}
        </Row>
        <Row title="Layout">
          {flag.layout.map((id) => (
            <CharacteristicLink key={id} group="layouts" id={id} />
          ))}
        </Row>
        <Row title="Stripes">
          <span className="py-1.5">
            {flag.stripes ? `${flag.stripes.count}, ${flag.stripes.direction}` : "None"}
          </span>
        </Row>
        <Row title="Symbols">
          {symbols.length > 0 ? (
            symbols.map((id) => <CharacteristicLink key={id} group="emblems" id={id} />)
          ) : (
            <span className="py-1.5">None</span>
          )}
        </Row>
      </dl>
      <h2 className="mt-12 mb-4 text-2xl font-bold">Flags with a lot in common</h2>
      <FlagGrid flags={similarFlags(flag, flags, 6)} />
    </>
  );
}
