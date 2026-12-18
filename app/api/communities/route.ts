import { emirates } from "@/lib/atlas";
import { catalogue } from "@/lib/database";
export async function GET(request: Request) {
  const { communities, storage, degraded } = await catalogue();
  const url = new URL(request.url);
  const emirate = url.searchParams.get("emirate");
  const q = (url.searchParams.get("q") ?? "").toLowerCase().slice(0, 200);
  return Response.json(
    {
      communities: communities.filter(
        (c) =>
          (!emirate || c.emirate === emirate) &&
          `${c.name} ${c.arabic}`.toLowerCase().includes(q),
      ),
      emirates,
      metadata: {
        storage,
        degraded,
        type: "curated geographic directory",
        coordinates: "approximate community centres",
        prices: "not provided",
        updated: "2026-12-18",
      },
    },
    { headers: { "Cache-Control": "public, max-age=3600" } },
  );
}
