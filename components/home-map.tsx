"use client";
import dynamic from "next/dynamic";
import { communities } from "@/lib/atlas";
const Map = dynamic(() => import("./atlas-map"), {
  ssr: false,
  loading: () => <div className="map-loading">Loading community map…</div>,
});
export function HomeMap() {
  return <Map items={communities} />;
}
