import { rentalData } from "@/lib/rentals";
export async function GET() {
  return Response.json(await rentalData());
}
