import Link from "next/link";
import { ShieldCheck, ArrowUpRight, Check, Clock3 } from "lucide-react";
import { PageHeading } from "@/components/ui";
import { emirates } from "@/lib/atlas";
export const metadata = { title: "Data and methodology" };
export default function Page() {
  return (
    <div className="page methodology">
      <PageHeading
        eyebrow="TRANSPARENCY IS A FEATURE"
        title="Know what is behind the numbers."
        description="Sources, limitations and release criteria. No hidden assumptions about what our data can support."
      />
      <div className="notice">
        <ShieldCheck size={21} />
        <p>
          <strong>Version 1.0 ? final free release.</strong> Community
          exploration, preference matching and scenario calculations work now.
          Current valuations, production forecasts and comprehensive live price
          feeds are excluded from this release.
        </p>
      </div>
      <section className="panel section"><h2>Free transaction research, independently evaluated</h2><p>The <Link href="/research">ML research lab</Link> uses a pinned, attributed third-party DLD-derived apartment snapshot through 14 December 2026. It compares Ridge and histogram gradient boosting with chronological validation, separate interval calibration and a held-out test. The selected model did not beat the simple baseline on overall test MAE, so it remains an educational experiment rather than a released valuation service.</p><p>Dubai market charts are derived from that snapshot; RAK charts are transcribed from an official report. These are different populations and reporting sources, and their totals should not be compared as equivalent measures. See each chart's scope.</p></section>
      <section className="section two-col">
        <article className="panel">
          <span className="tool-icon teal">
            <Check />
          </span>
          <h2>Included in version 1.0</h2>
          <ul className="prose-list">
            <li>
              A curated directory across seven emirates, with approximate
              community centres.
            </li>
            <li>Search, maps, side-by-side comparison and local shortlists.</li>
            <li><Link href="/guide">A local evidence guide</Link> that retrieves authored explanations and community pages, with explicit abstention for unsupported questions. It does not generate financial advice.</li>
            <li><Link href="/market/housing-support">Official housing-support counts for all seven emirates</Link> for 2020–2022. These are policy statistics, not property prices.</li>
            <li>
              <Link href="/market">Official aggregate market statistics</Link>{" "}
              with reporting periods, source reports and explicit coverage gaps.
            </li>
            <li>
              Preference matching using explicit tags and straight-line
              distances.
            </li>
            <li>
              Mortgage, investment cash flow and rent-versus-buy calculations
              from your inputs.
            </li>
          </ul>
        </article>
        <article className="panel">
          <span className="tool-icon coral">
            <Clock3 />
          </span>
          <h2>What we do not claim</h2>
          <ul className="prose-list">
            <li>
              Live property listings, verified market prices or current
              transaction coverage.
            </li>
            <li>Traffic-aware commutes or audited local amenity counts.</li>
            <li>
              Guaranteed returns, lending eligibility or an official valuation.
            </li>
            <li>Equal model accuracy across emirates with unequal data.</li>
          </ul>
        </article>
      </section>
      <section className="section">
        <div className="section-head">
          <div>
            <div className="eyebrow">
              SOURCE REGISTER · REVIEWED 18 DECEMBER 2026
            </div>
            <h2>Official starting points, clearly distinguished.</h2>
          </div>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Emirate</th>
                <th>Access assessment</th>
                <th>Valuation status</th>
                <th>Source</th>
              </tr>
            </thead>
            <tbody>
              {emirates.map((e) => (
                <tr key={e.id}>
                  <td>
                    <strong>{e.name}</strong>
                  </td>
                  <td>{e.access}</td>
                  <td>
                    <span className="badge amber">Outside v1.0 scope</span>
                  </td>
                  <td>
                    <a
                      href={e.source}
                      target="_blank"
                      rel="noreferrer"
                      className="text-link"
                    >
                      Official portal
                      <ArrowUpRight size={13} />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="muted">
          An identified portal is not a connected feed. Download access,
          history, field definitions, reuse terms and evaluation must be
          established before model release. No government endorsement is
          implied.
        </p>
      </section>
      <section className="panel section">
        <div className="eyebrow">MODEL RELEASE STANDARD</div>
        <h2>A valuation must earn its place here.</h2>
        <ol className="release-list">
          <li>
            <strong>Establish provenance.</strong>
            <span>
              Document source, permissions, extraction date, target definition
              and geographic coverage.
            </span>
          </li>
          <li>
            <strong>Validate every field.</strong>
            <span>
              Separate unit area from plot and building area; distinguish sale
              transactions, asking prices and rent contracts.
            </span>
          </li>
          <li>
            <strong>Evaluate out of time.</strong>
            <span>
              Train on older data, calibrate on a separate period and test on
              later observations. Control repeated-property leakage.
            </span>
          </li>
          <li>
            <strong>Measure uncertainty.</strong>
            <span>
              Publish absolute and percentage errors, interval width and
              observed coverage by supported segment.
            </span>
          </li>
          <li>
            <strong>Release deliberately.</strong>
            <span>
              Enable only reviewed segments. Decline unsupported properties and
              stale models; retain a previous model for rollback.
            </span>
          </li>
        </ol>
      </section>
      <section className="two-col section">
        <article className="panel">
          <h2>About the original experiment</h2>
          <p>
            This project began with a Dubai listing-price Random Forest model.
            Its recorded random-split R² was 0.818 and MAE was AED 456,522.
          </p>
          <p>
            The audit identified questionable area semantics, repeated
            observations, historical listings ending April 2024, and unsupported
            property types in the interface. Those scores are not current-market
            validation.
          </p>
          <p>
            <strong>
              The original model is not used to supply public valuations.
            </strong>{" "}
            Research artifacts stay separate from approved serving artifacts.
          </p>
        </article>
        <article className="panel">
          <h2>Calculators and recommendations</h2>
          <p>
            Calculator defaults are illustrative, not sourced market rates.
            Acquisition fees are an editable total assumption, not a statement
            of any emirate's legal fee schedule.
          </p>
          <p>
            Preference matching counts selected community tags and applies
            geographic and property-type filters. It is a transparent
            rules-based tool, not a learned recommendation model.
          </p>
          <p>
            Map coordinates are approximate centres. Straight-line distance is
            never presented as commute time.
          </p>
        </article>
      </section>
      <section className="panel section" id="privacy">
        <h2>Your information stays minimal.</h2>
        <p>
          No account is required. Shortlists are stored in your browser's local
          storage and do not sync across devices. Clearing your browser data
          removes them.
        </p>
        <p>
          Calculator values are processed in your browser. Downloaded reports
          remain on your device unless you choose to share them. Valuation
          requests send property characteristics to this application's API; do
          not enter personal information.
        </p>
        <p>
          The application does not add advertising trackers. The hosting
          provider may retain operational request logs. Map tiles are loaded
          from OpenStreetMap servers, which receive the normal network
          information needed to serve tiles.
        </p>
        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noreferrer"
          className="text-link"
        >
          Map data © OpenStreetMap contributors · ODbL
          <ArrowUpRight size={14} />
        </a>
      </section>
      <div className="trust-banner">
        <ShieldCheck />
        <div>
          <h3>A useful answer can be “not enough evidence.”</h3>
          <p>
            We would rather explain a limitation than hide it inside a
            precise-looking price.
          </p>
        </div>
        <Link href="/explore" className="button primary">
          Explore the UAE
        </Link>
      </div>
    </div>
  );
}
