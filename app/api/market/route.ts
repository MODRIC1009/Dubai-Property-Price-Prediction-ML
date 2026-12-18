import { marketData } from "@/lib/database";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  const result = await marketData();
  const emirate = new URL(request.url).searchParams.get("emirate");
  return Response.json(
    {
      ...result,
      series: result.series.filter((s) => !emirate || s.emirate === emirate),
      metadata: {
        granularity: "attributed report and transaction-snapshot aggregates",
        forecast: false,
        priceIndex: false,
      },
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    },
  );
}
