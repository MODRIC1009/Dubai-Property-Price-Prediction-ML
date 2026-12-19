import { rentalData } from "@/lib/rentals";
import { RentalExplorer } from "@/components/rental-explorer";
export const dynamic = "force-dynamic";
export const metadata = { title: "Rental evidence" };
export default async function Page() {
  return <RentalExplorer data={await rentalData()} />;
}
