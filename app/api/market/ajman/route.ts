import data from "@/lib/generated/ajman-sales.json";
export async function GET() { return Response.json(data); }
