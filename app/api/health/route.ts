export function GET() {
  return Response.json({
    status: "ok",
    application: "UAE Property Atlas",
    version: "0.1.0",
    valuationConfigured:
      process.env.ATLAS_ENABLE_VALUATION === "true" &&
      !!process.env.ATLAS_API_URL,
  });
}
