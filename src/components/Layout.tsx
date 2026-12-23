import { useEffect } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import { RandomButton } from "./RandomButton";

const navLink = ({ isActive }: { isActive: boolean }) =>
  `py-1 font-medium underline-offset-6 hover:underline ${isActive ? "underline decoration-3" : ""}`;

export function Layout() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <header className="bg-sky">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-7 gap-y-2 px-4 py-4 sm:px-6">
          <Link
            to="/"
            className="flex items-center gap-2 font-display text-2xl font-extrabold tracking-tight"
          >
            <img src="/favicon.svg" alt="" className="size-8" />
            flagcentral
          </Link>
          <nav className="order-last flex w-full gap-6 sm:order-none sm:w-auto">
            <NavLink to="/" end className={navLink}>
              Flags
            </NavLink>
            <NavLink to="/characteristics" className={navLink}>
              Characteristics
            </NavLink>
          </nav>
          <div className="ml-auto">
            <RandomButton>Random flag</RandomButton>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <Outlet />
      </main>
    </>
  );
}
