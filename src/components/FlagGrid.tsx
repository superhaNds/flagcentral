import { Link } from "react-router";
import { type Flag, flagImage } from "../lib/data";

export function FlagGrid({ flags }: { flags: Flag[] }) {
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-x-4 gap-y-6 sm:grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))]">
      {flags.map((flag) => (
        <li key={flag.code}>
          <Link to={`/flag/${flag.code}`} className="group block rounded-lg">
            <span className="flex aspect-3/2 items-center justify-center rounded-lg bg-sky p-4">
              <img
                src={flagImage(flag.code)}
                alt=""
                loading="lazy"
                className="max-h-full max-w-full drop-shadow-[0_1px_2px_rgb(20_33_61/.35)] transition duration-200 group-hover:-rotate-2 group-hover:scale-110"
              />
            </span>
            <span className="mt-2 block font-medium leading-snug group-hover:underline">
              {flag.name}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
