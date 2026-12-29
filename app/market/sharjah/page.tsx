import Link from "next/link";
import { PageHeading } from "@/components/ui";

export const metadata = { title: "Sharjah public market brief" };
export default function Page() {
  return <div className="page methodology">
    <PageHeading eyebrow="PUBLIC REPORT SUMMARY" title="Sharjah market brief."
      description="Selected reported facts for November 2026, with a direct source link. This is a dated news summary, not a live market feed." />
    <section className="panel section">
      <h2>November 2026 activity</h2>
      <p>WAM reported the registration department’s monthly figures on 8 December 2026.</p>
      <dl>
        <dt>Reported total trading value</dt><dd>AED 5 billion</dd>
        <dt>All reported transactions</dt><dd>7,421</dd>
        <dt>Reported sales</dt><dd>2,476</dd>
      </dl>
      <p>All transactions include procedures beyond sales. The total trading value must not be labelled as residential sales value or divided by the sales count to estimate a typical home price.</p>
      <a className="button secondary" href="https://www.wam.ae/en/article/c3ncybr-aed-billion-sharjah-real-estate-trading-november" target="_blank" rel="noreferrer">Read the WAM source report</a>
    </section>
    <section className="panel section">
      <h2>What this evidence supports</h2>
      <p>A snapshot of reported activity for one month. It does not establish a price trend, rental yield, district-level valuation or a forecast.</p>
      <p>This brief cites a few factual indicators. It does not redistribute the article or represent it as an openly licensed dataset. No property records from this report are used for model training.</p>
      <p>Reviewed 29 December 2026. The licensed, comparable transaction dataset needed for Sharjah valuations remains unavailable in Atlas.</p>
      <Link className="button" href="/market">Return to market intelligence</Link>
      <Link className="button" href="/methodology">Read data and methodology</Link>
    </section>
  </div>;
}
