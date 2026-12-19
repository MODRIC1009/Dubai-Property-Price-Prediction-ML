import { Suspense } from "react";
import { ValuationForm } from "@/components/valuation-form";
export const metadata = { title: "Property valuation" };
export default function Page() {
  return (
    <Suspense fallback={<div className="page">Loading valuation form…</div>}>
      <ValuationForm />
    </Suspense>
  );
}
