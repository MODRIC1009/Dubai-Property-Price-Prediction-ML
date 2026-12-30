"use client";
import { useState } from "react";
import { money } from "@/lib/atlas";
import { portfolio } from "@/lib/insights";
import type { FinanceInput } from "@/lib/finance";

async function exportReport(items: FinanceInput[]) {
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
  const document = await PDFDocument.create();
  const font = await document.embedFont(StandardFonts.Helvetica);
  const bold = await document.embedFont(StandardFonts.HelveticaBold);
  const p = document.addPage([595, 842]);
  const ink = rgb(0.04, 0.19, 0.23),
    green = rgb(0.04, 0.42, 0.35);
  function line(text: string, y: number, size = 11, x = 40, strong = false) {
    p.drawText(text, {
      x,
      y,
      size,
      font: strong ? bold : font,
      color: strong ? green : ink,
    });
  }
  const value = (n: number) => Math.round(n).toLocaleString("en-US");
  const total = portfolio(items);
  line("UAE PROPERTY ATLAS    /    INVESTMENT RESEARCH", 790, 11, 40, true);
  line("Portfolio cash flow", 747, 26);
  line(
    "Year one   /   AED   /   " + new Date().toISOString().slice(0, 10),
    720,
  );
  line(
    "Initial cash      " +
      value(total.cash) +
      "      |      Loan principal      " +
      value(total.debt),
    680,
    12,
  );
  line(
    "Operating income      " +
      value(total.noi) +
      "      |      Cash flow      " +
      value(total.flow),
    655,
    12,
    40,
    true,
  );
  line(
    "Cash on cash      " +
      (total.returnPct === null
        ? "Undefined"
        : total.returnPct.toFixed(2) + "%"),
    631,
  );
  items.forEach((v, i) => {
    const y = 585 - 83 * i,
      r = total.rows[i];
    line(
      "PROPERTY " +
        (i + 1) +
        "     /     " +
        value(v.price) +
        " AED     /     Annual cash flow " +
        value(r.annualCashFlow),
      y,
      11,
      40,
      true,
    );
    line(
      "Down " +
        v.downPaymentPct +
        "%    Fees " +
        v.acquisitionFeePct +
        "%    Rate " +
        v.annualInterestPct +
        "%    Term " +
        v.loanYears +
        " yr",
      y - 16,
      10,
    );
    line(
      "Rent " +
        value(v.annualRent) +
        "    Vacancy " +
        v.vacancyPct +
        "%    Management " +
        v.managementPct +
        "%    Debt service " +
        value(r.annual[0].debtService),
      y - 31,
      10,
    );
    line(
      "Service " +
        value(v.annualServiceCharge) +
        "    Maintenance " +
        value(v.annualMaintenance) +
        "    Insurance " +
        value(v.annualInsurance),
      y - 46,
      10,
    );
  });
  line(
    "Illustrative inputs. Cash flow equals operating income less debt service.",
    65,
    10,
  );
  line(
    "Amounts rounded to whole AED. Excludes resale, appreciation and tax.",
    49,
    10,
  );
  const url = URL.createObjectURL(
    new Blob([new Uint8Array(await document.save())], {
      type: "application/pdf",
    }),
  );
  const a = window.document.createElement("a");
  a.href = url;
  a.download = "atlas-portfolio.pdf";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

export function Portfolio({ input }: { input: FinanceInput | null }) {
  const [items, set] = useState<FinanceInput[]>([]),
    [error, setError] = useState(false);
  const t = portfolio(items);
  return (
    <section className="panel section" id="portfolio">
      <h2>Investment portfolio</h2>
      <p>
        Add the current calculator inputs, then change them for the next
        property. Up to six snapshots stay here until you leave this page.
      </p>
      <button
        type="button"
        className="button primary"
        disabled={!input || items.length >= 6}
        onClick={() => input && set([...items, { ...input }])}
      >
        Add property to portfolio
      </button>
      {items.length > 0 && (
        <>
          <p role="status">
            <strong>
              {items.length} properties · Year-one cash flow {money(t.flow)}
            </strong>
          </p>
          <p>
            Initial cash {money(t.cash)} · Loans {money(t.debt)} · Net operating
            income {money(t.noi)} · Cash on cash{" "}
            {t.returnPct === null ? "undefined" : t.returnPct.toFixed(2) + "%"}
          </p>
          {items.map((v, i) => (
            <div key={i} className="atlas-row">
              <span>
                #{i + 1} · {money(v.price)}
                <br />
                Rent {money(v.annualRent)} · Cash flow{" "}
                {money(t.rows[i].annualCashFlow)}
              </span>
              <button
                className="button"
                onClick={() => set(items.filter((_, j) => i !== j))}
              >
                Remove #{i + 1}
              </button>
            </div>
          ))}
          <button
            className="button"
            onClick={() => {
              setError(false);
              void exportReport(items).catch(() => setError(true));
            }}
          >
            Download portfolio PDF
          </button>
          {error && (
            <p role="alert">Report unavailable. Please retry or use print.</p>
          )}
        </>
      )}
    </section>
  );
}
