import study from "./generated/experiments.json";
export type PortableModel = {
  intercept: number;
  coefficients?: number[];
  trees?: [number, number, number, number, number, boolean, boolean][][];
  radius: number;
  date: string;
  globalMean: number;
  areaMap: Record<string, number>;
  projectMap: Record<string, number>;
};
export function predictLog(model: PortableModel, features: number[]) {
  if (features.length !== 6 || !features.every(Number.isFinite))
    throw new Error("Invalid model features");
  let value = model.intercept;
  if (model.coefficients)
    value += model.coefficients.reduce((sum, w, i) => sum + w * features[i], 0);
  else
    for (const tree of model.trees ?? []) {
      let index = 0;
      let steps = 0;
      while (!tree[index][5]) {
        if (++steps > tree.length) throw new Error("Invalid tree");
        const node = tree[index];
        index = features[node[1]] <= node[2] ? node[3] : node[4];
      }
      value += tree[index][0];
    }
  return value;
}
export function researchEstimate(
  model: PortableModel,
  input: {
    area: string;
    project: string;
    areaSqm: number;
    bedrooms: number;
    registration: string;
  },
) {
  if (
    !Object.hasOwn(model.areaMap, input.area) ||
    !Number.isFinite(input.areaSqm) ||
    input.areaSqm < 20 ||
    input.areaSqm > 1000 ||
    !Number.isInteger(input.bedrooms) ||
    input.bedrooms < 0 ||
    input.bedrooms > 4 ||
    !["Ready", "Off-Plan"].includes(input.registration)
  )
    throw new Error(
      "Choose a supported area, 0–4 bedrooms and 20–1,000 square metres.",
    );
  if (
    input.project &&
    (!input.project.startsWith(input.area + " | ") ||
      !Object.hasOwn(model.projectMap, input.project))
  )
    throw new Error("Choose a project in the selected area.");
  const years =
    (Date.parse(model.date + "T00:00:00Z") -
      Date.parse("2023-01-01T00:00:00Z")) /
    86400000 /
    365.25;
  const features = [
    Math.log(input.areaSqm * 10.7639),
    input.bedrooms,
    years,
    input.registration === "Off-Plan" ? 1 : 0,
    model.areaMap[input.area],
    input.project ? model.projectMap[input.project] : model.globalMean,
  ];
  const log = predictLog(model, features);
  const terms = model.coefficients?.map(
    (w, i) => w * (features[i] - study.means[i]),
  );
  return {
    explanation: terms && { base: predictLog(model, study.means), terms },
    estimate: Math.exp(log),
    lower: Math.exp(log - model.radius),
    upper: Math.exp(log + model.radius),
  };
}
