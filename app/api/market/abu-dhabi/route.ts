import data from "@/lib/generated/abu-dhabi-benchmarks.json";
export function GET() {
  return Response.json({
    ...data,
    storage: "versioned_snapshot",
    live: false,
    propertyPredictions: false,
  });
}
