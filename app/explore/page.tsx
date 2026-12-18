import { Suspense } from "react";
import { Explorer } from "@/components/explorer";
export const metadata = { title: "Explore communities" };
export default function Page() {
  return (
    <Suspense fallback={<div className="page">Loading explorer…</div>}>
      <Explorer />
    </Suspense>
  );
}
