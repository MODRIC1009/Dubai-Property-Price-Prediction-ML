import Link from "next/link";
import { PageHeading } from "@/components/ui";
export const metadata = { title: "Valuation scope" };
export default function Page() {
  return <div className="page methodology">
    <PageHeading eyebrow="VERSION 1.0 SCOPE" title="Property valuations are not included."
      description="Atlas is a free community research and decision-support application. This release does not provide current property-price estimates or rental forecasts." />
    <section className="panel section">
      <h2>Use the available tools</h2>
      <p>Explore dated market evidence, compare communities, or calculate ownership costs using your own price and rent assumptions. The ML lab publishes historical experiments with their validation limits.</p>
      <Link className="button primary" href="/calculator">Build a cost scenario</Link>
      <Link className="button" href="/market">Explore market evidence</Link>
      <Link className="button" href="/research">Open the ML research lab</Link>
      <p>No valuation service or future launch date is promised. Existing API clients receive an explicit unavailable response.</p>
    </section>
  </div>;
}
