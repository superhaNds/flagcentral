import { Link } from "react-router";

export function NotFoundPage() {
  return (
    <>
      <title>Not found | flagcentral</title>
      <h1 className="text-4xl font-extrabold tracking-tight">There is no flag here</h1>
      <p className="mt-3 text-lg">
        <Link to="/" className="underline underline-offset-4">
          See all flags
        </Link>
      </p>
    </>
  );
}
