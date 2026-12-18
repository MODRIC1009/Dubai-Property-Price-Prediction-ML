import { Suspense } from "react";
import { Comparison } from "@/components/comparison";
export const metadata = { title: "Compare communities" };
export default function Page() {
  return (
    <Suspense fallback={<div className="page">Loading comparison…</div>}>
      <Comparison />
    </Suspense>
  );
}
