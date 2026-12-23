import { useSearchParams } from "react-router";
import { Finder } from "../components/Finder";
import { FlagGrid } from "../components/FlagGrid";
import { flags } from "../lib/data";
import { type Filters, matches, readFilters, writeFilters } from "../lib/search";

export function CataloguePage() {
  const [params, setParams] = useSearchParams();
  const filters = readFilters(params);
  const found = flags.filter((flag) => matches(flag, filters));
  const change = (next: Filters) =>
    setParams(writeFilters(next), { replace: true, preventScrollReset: true });
  const filtered = params.size > 0;

  const finder = <Finder flags={flags} filters={filters} onChange={change} />;

  return (
    <>
      <title>flagcentral</title>
      <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">Which flag was that?</h1>
      <p className="mt-2 max-w-prose text-lg text-muted">
        Pick what you remember, or just look around.
      </p>
      <div className="mt-8 gap-10 lg:grid lg:grid-cols-[19rem_1fr]">
        <aside>
          <input
            type="search"
            aria-label="Search by name"
            placeholder="Search by name"
            value={filters.text}
            onChange={(event) => change({ ...filters, text: event.target.value })}
            className="mb-6 w-full rounded-full border border-line bg-white px-4 py-2.5 placeholder:text-muted"
          />
          <div className="hidden lg:block">{finder}</div>
          <details className="mb-6 rounded-xl border border-line bg-white/60 p-4 lg:hidden">
            <summary className="font-semibold">Find by characteristics</summary>
            <div className="mt-4">{finder}</div>
          </details>
        </aside>
        <section aria-label="Flags">
          <div className="mb-4 flex min-h-8 items-center gap-4">
            <p aria-live="polite" className="font-medium">
              {found.length} {found.length === 1 ? "flag" : "flags"}
            </p>
            {filtered && (
              <button
                type="button"
                onClick={() => setParams({}, { replace: true })}
                className="font-medium underline underline-offset-4"
              >
                Clear all
              </button>
            )}
          </div>
          {found.length > 0 ? (
            <FlagGrid flags={found} />
          ) : (
            <p className="rounded-xl bg-sky p-8 text-lg">
              No flag has all of that. Try removing one of your choices.
            </p>
          )}
        </section>
      </div>
    </>
  );
}
