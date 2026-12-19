import { NextResponse } from "next/server";
import { valuationSchema, valuationResultSchema } from "@/lib/valuation";
export const runtime = "nodejs";
export async function POST(request: Request) {
  if (Number(request.headers.get("content-length") ?? 0) > 8192)
    return NextResponse.json({ message: "Request too large" }, { status: 413 });
  try {
    const text = await request.text();
    if (text.length > 8192)
      return NextResponse.json(
        { message: "Request too large" },
        { status: 413 },
      );
    const parsed = valuationSchema.safeParse(JSON.parse(text));
    if (!parsed.success)
      return NextResponse.json(
        {
          message: "Please check your property details.",
          issues: parsed.error.issues,
        },
        { status: 400 },
      );
    if (
      process.env.ATLAS_ENABLE_VALUATION !== "true" ||
      !process.env.ATLAS_API_URL
    )
      return NextResponse.json(
        {
          status: "unavailable",
          message:
            "A current, validated model is not yet available for this property. We do not substitute historical asking prices for a current valuation. You can compare communities and calculate ownership costs now.",
        },
        { headers: { "Cache-Control": "no-store" } },
      );
    const response = await fetch(
      `${process.env.ATLAS_API_URL.replace(/\/$/, "")}/v1/valuation`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
        signal: AbortSignal.timeout(10000),
        cache: "no-store",
      },
    );
    if (!response.ok) throw new Error("Valuation service unavailable");
    const validated = valuationResultSchema.safeParse(await response.json());
    if (!validated.success) throw new Error("Invalid valuation evidence");
    return NextResponse.json(validated.data, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    if (error instanceof SyntaxError)
      return NextResponse.json({ message: "Invalid request" }, { status: 400 });
    return NextResponse.json(
      {
        status: "unavailable",
        message:
          "The valuation service is temporarily unavailable. Please try again later.",
      },
      { status: 503 },
    );
  }
}
