export type RentalRow = {
  community: string;
  segment: string;
  contracts: number;
  annualRent: number;
  url: string;
};
export type RentalSnapshot = {
  dataThrough: string;
  revision: string;
  rows: RentalRow[];
};

// Quoted fields, embedded commas/newlines and escaped quotes are valid CSV.
export function parseCSV(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [],
    field = "",
    quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') {
      if (quoted && text[i + 1] === '"') {
        field += '"';
        i++;
      } else quoted = !quoted;
    } else if (!quoted && (c === "," || c === "\n")) {
      row.push(field.replace(/\r$/, ""));
      field = "";
      if (c === "\n") {
        rows.push(row);
        row = [];
      }
    } else field += c;
  }
  if (quoted) throw new Error("Unclosed CSV quote");
  if (field || row.length) {
    row.push(field.replace(/\r$/, ""));
    rows.push(row);
  }
  const header = rows.shift();
  if (!header || new Set(header).size !== header.length)
    throw new Error("Invalid CSV header");
  return rows
    .filter((r) => r.some(Boolean))
    .map((r) => {
      if (r.length !== header.length) throw new Error("CSV column mismatch");
      return Object.fromEntries(header.map((h, i) => [h, r[i]]));
    });
}

export function rentalSnapshot(
  csv: string,
  readme: string,
  revision: string,
  today = new Date(),
): RentalSnapshot {
  if (!/^license: cc-by-4\.0\s*$/m.test(readme))
    throw new Error("Licence changed");
  const dataThrough = readme.match(
    /\*\*Data through:\*\*\s*(\d{4}-\d{2}-\d{2})/,
  )?.[1];
  if (!dataThrough || !/^[a-f0-9]{40}$/.test(revision))
    throw new Error("Missing provenance");
  const date = new Date(dataThrough + "T00:00:00Z");
  if (
    !Number.isFinite(+date) ||
    date.toISOString().slice(0, 10) !== dataThrough ||
    +date > +today
  )
    throw new Error("Invalid source date");
  const input = parseCSV(csv);
  if (!input.length || input.length > 10000)
    throw new Error("Unexpected source size");
  const seen = new Set<string>();
  const rows: RentalRow[] = [];
  for (const r of input) {
    if (
      !["community", "label", "n_rents", "rent_median", "url"].every(
        (k) => k in r,
      )
    )
      throw new Error("Source schema changed");
    const contracts = Number(r.n_rents || 0),
      annualRent = Number(r.rent_median || 0);
    if (
      !Number.isInteger(contracts) ||
      contracts < 0 ||
      !Number.isFinite(annualRent) ||
      annualRent < 0
    )
      throw new Error("Invalid source values");
    if (contracts < 30 || annualRent === 0) continue;
    if (
      annualRent < 1000 ||
      annualRent > 10000000 ||
      !r.community ||
      !r.label ||
      r.community.length > 200 ||
      r.label.length > 200
    )
      throw new Error("Implausible rental segment");
    const sourceUrl = r.url || "https://datadubai.ae/sources/";
    const url = new URL(sourceUrl);
    if (
      url.protocol !== "https:" ||
      url.hostname !== "datadubai.ae" ||
      url.username ||
      url.password
    )
      throw new Error("Untrusted attribution link");
    const key = r.community + "|" + r.label;
    if (seen.has(key)) throw new Error("Duplicate rental segment");
    seen.add(key);
    rows.push({
      community: r.community,
      segment: r.label,
      contracts,
      annualRent,
      url: sourceUrl,
    });
  }
  if (!rows.length) throw new Error("No supported rental segments");
  return { dataThrough, revision, rows };
}
