import data from "@/lib/generated/housing-support.json";
export async function GET() {return Response.json(data);}
