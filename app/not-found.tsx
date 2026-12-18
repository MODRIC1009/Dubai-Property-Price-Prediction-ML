import Link from "next/link";
export default function NotFound() {
  return (
    <div className="page empty-state">
      <h1>This place is off our map.</h1>
      <p>The page or community could not be found.</p>
      <Link href="/explore" className="button primary">
        Explore communities
      </Link>
    </div>
  );
}
