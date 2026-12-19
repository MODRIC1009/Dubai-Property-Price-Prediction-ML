import { communities, distanceKm, type Community } from "./atlas";
export function recommend(options: {
  tags: string[];
  type: string;
  emirate?: string;
  anchor?: { lat: number; lng: number };
  maxDistanceKm?: number;
}) {
  return communities
    .filter(
      (c) =>
        (!options.emirate || c.emirate === options.emirate) &&
        c.types.includes(options.type),
    )
    .map((c) => {
      const matched = c.tags.filter((t) => options.tags.includes(t));
      const distance = options.anchor
        ? distanceKm(options.anchor.lat, options.anchor.lng, c.lat, c.lng)
        : null;
      return {
        community: c,
        matched,
        distance,
        score: options.tags.length ? matched.length / options.tags.length : 0,
      };
    })
    .filter(
      (c) =>
        c.distance === null ||
        !options.maxDistanceKm ||
        c.distance <= options.maxDistanceKm,
    )
    .sort(
      (a, b) =>
        b.score - a.score ||
        (a.distance ?? 0) - (b.distance ?? 0) ||
        a.community.name.localeCompare(b.community.name),
    );
}
export function compareSelection(ids: string[]): Community[] {
  return [...new Set(ids)]
    .map((id) => communities.find((c) => c.id === id))
    .filter((c): c is Community => !!c)
    .slice(0, 3);
}
