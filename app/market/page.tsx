import { marketData } from "@/lib/database";
import { MarketExplorer } from "@/components/market-explorer";
export const dynamic = "force-dynamic";
export const metadata = { title: "Market intelligence" };
export default async function Page() {
  return <MarketExplorer {...await marketData()} />;
}
