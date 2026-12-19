import test from "node:test";
import assert from "node:assert/strict";
import { parseCSV, rentalSnapshot } from "../lib/rental-validation";
const readme = "license: cc-by-4.0\n**Data through:** 2026-12-11";
const header = "community,label,n_rents,rent_median,url\n";
const row =
  "Marina,1-bedroom,30,100000,https://datadubai.ae/communities/marina/\n";
const rev = "a".repeat(40),
  today = new Date("2026-12-19");
test("CSV supports quoted commas, escaped quotes and line breaks", () => {
  assert.deepEqual(parseCSV('a,b\n"A, B","say ""hello""\nthere"\n'), [
    { a: "A, B", b: 'say "hello"\nthere' },
  ]);
  assert.throws(() => parseCSV('a,b\n"unfinished'));
});
test("Rental evidence uses rent sample size and suppresses thin cohorts", () => {
  assert.equal(rentalSnapshot(header + row, readme, rev, today).rows.length, 1);
  assert.throws(() =>
    rentalSnapshot(header + row.replace(",30,", ",29,"), readme, rev, today),
  );
  assert.equal(
    rentalSnapshot(
      header + row.replace("https://datadubai.ae/communities/marina/", ""),
      readme,
      rev,
      today,
    ).rows[0].url,
    "https://datadubai.ae/sources/",
  );
});
test("Refresh fails closed on licence, date, links, schema and duplicates", () => {
  for (const [csv, doc] of [
    [header + row, readme.replace("cc-by-4.0", "unknown")],
    [header + row, readme.replace("2026-12-11", "2027-01-01")],
    [header + row.replace("https://datadubai.ae", "javascript://evil"), readme],
    [header.replace("n_rents", "n") + row, readme],
    [header + row + row, readme],
  ])
    assert.throws(() => rentalSnapshot(csv, doc, rev, today));
});
