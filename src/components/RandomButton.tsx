import type { ReactNode } from "react";
import { useNavigate, useParams } from "react-router";
import { randomFlag } from "../lib/data";

export function RandomButton({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const { code } = useParams();
  return (
    <button
      type="button"
      onClick={() => navigate(`/flag/${randomFlag(code).code}`)}
      className="rounded-full bg-signal px-5 py-2 font-semibold transition hover:brightness-95 active:scale-95"
    >
      {children}
    </button>
  );
}
