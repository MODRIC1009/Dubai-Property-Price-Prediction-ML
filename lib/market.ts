import dubaiSeries from "./generated/dubai-market.json" with { type: "json" };
/** Attributed aggregates, not unit-level training labels. */
export const rakReportUrl =
  "https://mun.rak.ae/wp-content/uploads/%D8%A7%D9%84%D8%AA%D8%B5%D8%B1%D9%81%D8%A7%D8%AA-%D8%A7%D9%84%D8%B9%D9%82%D8%A7%D8%B1%D9%8A%D8%A91-2026-%D8%B3%D8%A8%D8%AA%D9%85%D8%A8%D8%B1.pdf";
export type MarketSeries = {
  id: string;
  emirate: string;
  metric: string;
  unit: string;
  sourceId: string;
  sourceUrl: string;
  title: string;
  scope: string;
  frequency: string;
  reviewedAt: string;
  notes: string;
  observations: { period: string; value: number }[];
};
export const marketSeries: MarketSeries[] = [
  dubaiSeries,
  {
    id: "rak-registered-sales-value-2026",
    emirate: "ras-al-khaimah",
    metric: "registered_sales_value",
    unit: "AED_million",
    sourceId: "official-ras-al-khaimah",
    sourceUrl: rakReportUrl,
    title: "Registered sales value",
    scope:
      "All property sales registered in the municipality report; not a residential price index",
    frequency: "monthly",
    reviewedAt: "2026-12-18",
    notes:
      "Transcribed from RAK Municipality's September 2026 report, page 1. Excludes mortgages and waivers. Rounded monthly AED-million values. Reporting dates are not live transaction dates. Changes can reflect transaction volume and property mix.",
    observations: [
      { period: "2026-01-01", value: 250 },
      { period: "2026-02-01", value: 371 },
      { period: "2026-03-01", value: 144 },
      { period: "2026-04-01", value: 205 },
      { period: "2026-05-01", value: 184 },
      { period: "2026-06-01", value: 199 },
      { period: "2026-07-01", value: 321 },
      { period: "2026-08-01", value: 220 },
      { period: "2026-09-01", value: 230 },
    ],
  },
];
