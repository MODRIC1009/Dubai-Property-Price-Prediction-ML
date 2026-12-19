import { dataStatus } from "@/lib/database";
export const dynamic = "force-dynamic";
export async function GET() {
  const status = await dataStatus();
  return Response.json(status, {
    status: status.database === "unavailable" ? 503 : 200,
    headers: {
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
    },
  });
}
