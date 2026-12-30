import { communities, type Community } from "./atlas";
import { calculateFinance, type FinanceInput } from "./finance";

export function portfolio(items: FinanceInput[]) {
  const rows = items.map(calculateFinance);
  const sum = (
    key: "initialCash" | "annualCashFlow" | "annualNOI" | "principal",
  ) => rows.reduce((total, r) => total + r[key], 0);
  const cash = sum("initialCash"),
    flow = sum("annualCashFlow");
  return {
    cash,
    flow,
    noi: sum("annualNOI"),
    debt: sum("principal"),
    returnPct: cash > 0 ? (100 * flow) / cash : null,
    rows,
  };
}

function attributes(c: Community) {
  return [...c.tags, ...c.types];
}
export function similarity(a: Community, b: Community) {
  const left = new Set(attributes(a)),
    right = new Set(attributes(b));
  const shared = [...left].filter((x) => right.has(x));
  return { shared, score: shared.length / new Set([...left, ...right]).size };
}
// Average-link agglomerative clustering over Jaccard similarity.
export function clusters(k: number) {
  if (!Number.isInteger(k) || k < 1 || k > communities.length)
    throw Error("Invalid group count");
  const groups = communities.map((c) => [c]);
  while (groups.length > k) {
    let best = -1,
      first = 0,
      second = 1;
    for (const [i, a] of groups.entries())
      for (let j = i + 1; j < groups.length; j++) {
        const b = groups[j];
        const score =
          a.reduce(
            (s, x) => s + b.reduce((t, y) => t + similarity(x, y).score, 0),
            0,
          ) /
          (a.length * b.length);
        if (score > best) {
          best = score;
          first = i;
          second = j;
        }
      }
    groups[first].push(...groups.splice(second, 1)[0]);
  }
  return groups;
}
