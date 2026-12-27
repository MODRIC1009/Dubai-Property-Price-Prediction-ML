import { communities } from "./atlas";

export type GuideAnswer = { id: string; title: string; text: string; href: string };
const topics = [
  { id: "coverage", title: "Coverage across seven emirates", words: ["coverage", "emirate", "data", "sharjah", "fujairah", "quwain", "uaq", "ajman", "dubai", "khaimah"], text: "The directory and historical housing-support counts cover all seven emirates. Market evidence is connected for Dubai, Abu Dhabi, Ajman and Ras Al Khaimah, with different scopes. Suitable licensed market datasets for Sharjah, Fujairah and Umm Al Quwain are still missing. These sources are not comparable property-price indices.", href: "/methodology" },
  { id: "valuation", title: "Can Atlas value a property?", words: ["valuation", "value", "predict", "prediction", "forecast", "price", "worth", "estimate"], text: "Public property valuations and rental forecasts are unavailable. The models are research experiments; historical accuracy does not establish reliability for your property. The research page reports baselines, uncertainty and validation limitations.", href: "/research" },
  { id: "rental", title: "What rental evidence is available?", words: ["rent", "rental", "lease", "ejari", "contract"], text: "Dubai rental evidence includes attributed aggregate benchmarks and separate registered-contract research. Asking rents, registered rents and model predictions are different measures. Neither benchmark medians nor research results are a rental quote for an individual home.", href: "/rentals" },
  { id: "finance", title: "Explore ownership scenarios", words: ["mortgage", "calculator", "deposit", "yield", "investment", "buy", "cash", "finance"], text: "The ownership calculator uses your assumptions for mortgage payments, cash flow and rent-versus-buy scenarios. Enter your own price, rent, fees and financing terms. Results are scenarios, not forecasts, lender offers or guaranteed returns.", href: "/calculator" },
  { id: "matching", title: "Find a neighbourhood", words: ["neighbourhood", "neighborhood", "recommend", "match", "waterfront", "family", "commute", "school"], text: "Preference matching ranks curated communities using the tags you choose and optional straight-line distance. It does not measure traffic, school quality or personalised investment suitability. Open the matcher to set your priorities.", href: "/match" },
  { id: "saved", title: "Keep and compare communities", words: ["save", "saved", "shortlist", "compare", "comparison"], text: "Save communities from the directory and compare up to three. Your shortlist is stored in this browser. It is not an account and does not automatically sync between devices.", href: "/saved" },
  { id: "housing", title: "Historical housing support", words: ["housing", "support", "policy", "loan", "government"], text: "Official housing-support loan-decision counts cover all seven emirates for 2020â€“2022. These are historical policy statistics, not current property prices, housing availability or evidence that you qualify for support.", href: "/market/housing-support" },
  { id: "research", title: "Understand the ML evidence", words: ["model", "ml", "research", "accuracy", "validation", "baseline", "training"], text: "Research reports compare models against baselines using time-based evaluation and uncertainty intervals. Missing identity and source semantics, limited fresh segment observations and release review still prevent production approval. Monitoring never automatically enables a model.", href: "/research" },
] satisfies (GuideAnswer & { words: string[] })[];

const normalize = (value: string) => value.toLocaleLowerCase("en").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/** Local retrieval of authored explanations, never generated financial claims. */
export function findGuideAnswers(question: string): GuideAnswer[] {
  if (!question.trim() || question.length > 500) return [];
  const normalized = normalize(question);
  const tokens = new Set(normalized.split(" "));
  const matches = topics.map(({ words, ...answer }) => ({ answer, score: words.filter(word => (tokens.has(word) || tokens.has(word + "s"))).length }))
    .filter(item => item.score > 0).sort((a, b) => b.score - a.score);
  const communityMatches = communities.filter(c => normalized.includes(normalize(c.name)) || normalized.includes(normalize(c.arabic)))
    .map(c => ({ id: c.id, title: c.name, text: c.description + " This is a curated community guide, not a listing or valuation.", href: `/communities/${c.id}` }));
  return [...communityMatches, ...matches.map(item => item.answer)].slice(0, 4);
}

