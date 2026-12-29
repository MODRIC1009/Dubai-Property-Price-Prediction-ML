import Link from "next/link";
import { PageHeading } from "@/components/ui";

export const metadata = { title: "Fujairah public construction brief" };
export default function Page() {
  return <div className="page methodology">
    <PageHeading eyebrow="PUBLIC REPORT SUMMARY" title="Fujairah construction brief."
      description="Selected official building-permit facts for 2025. These describe administrative construction activity across the emirate, not property prices." />
    <section className="panel section">
      <h2>2025 permit activity</h2>
      <p>Fujairah Statistics Centre reports figures supplied by Fujairah Municipality and Dibba Municipality in its Construction and Building chapter, table 2-3, printed page 49.</p>
      <dl>
        <dt>All building permits issued</dt><dd>2,806</dd>
        <dt>Permits classified as new and renewal</dt><dd>1,912</dd>
        <dt>Permits classified as maintenance</dt><dd>315</dd>
      </dl>
      <p>The total also includes annexes, temporary permits and other permits. New and renewal is a combined category: it must not be described as newly built homes.</p>
      <a className="button secondary" href="https://www.fscfuj.gov.ae/WebsiteFiles/Reports/1077/Chapter2ConstructionandBuilding.pdf#page=6" target="_blank" rel="noreferrer">Read the official construction report (PDF)</a>
    </section>
    <section className="panel section">
      <h2>What this evidence supports</h2>
      <p>A dated indicator of permit activity across the Emirate of Fujairah, including Dibba. Permits are not completed buildings, available homes, registered sales or tenancy contracts. These figures cannot establish prices, rental yields or a housing-supply forecast.</p>
      <p>This brief cites selected factual indicators; it does not redistribute the report or claim an open-data licence. No records from it are used for model training.</p>
      <p>Reviewed 29 December 2026. Comparable licensed property transaction and rental datasets for Fujairah remain unavailable in Atlas.</p>
      <Link className="button" href="/market">Return to market intelligence</Link>
      <Link className="button" href="/methodology">Read data and methodology</Link>
    </section>
  </div>;
}
