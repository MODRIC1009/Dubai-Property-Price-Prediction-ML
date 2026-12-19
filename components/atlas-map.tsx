"use client";
import { useEffect, useRef } from "react";
import { type Community, emirateName } from "@/lib/atlas";
import "leaflet/dist/leaflet.css";
export default function AtlasMap({
  items,
  selected,
  onSelect,
}: {
  items: Community[];
  selected?: string;
  onSelect?: (id: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let disposed = false;
    let map: import("leaflet").Map | undefined;
    import("leaflet").then((L) => {
      if (disposed || !ref.current) return;
      map = L.map(ref.current, { scrollWheelZoom: false }).setView(
        [24.95, 55.3],
        7,
      );
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 18,
      }).addTo(map);
      items.forEach((c) => {
        const marker = L.circleMarker([c.lat, c.lng], {
          radius: selected === c.id ? 10 : 7,
          color: "#ffffff",
          weight: 2,
          fillColor: selected === c.id ? "#d96545" : "#18746c",
          fillOpacity: 1,
        }).addTo(map!);
        const wrap = document.createElement("div");
        const title = document.createElement("strong");
        title.textContent = c.name;
        wrap.append(
          title,
          document.createElement("br"),
          document.createTextNode(emirateName(c.emirate)),
        );
        const a = document.createElement("a");
        a.href = `/communities/${c.id}`;
        a.textContent = "Explore community →";
        a.style.display = "block";
        a.style.marginTop = "8px";
        wrap.append(a);
        marker.bindPopup(wrap);
        marker.on("click", () => onSelect?.(c.id));
      });
      if (items.length)
        map.fitBounds(
          L.latLngBounds(items.map((c) => [c.lat, c.lng] as [number, number])),
          { padding: [35, 35], maxZoom: 12 },
        );
    });
    return () => {
      disposed = true;
      map?.remove();
    };
  }, [items, selected, onSelect]);
  return (
    <div
      ref={ref}
      className="atlas-map"
      role="region"
      aria-label="Interactive community map. The community list below provides the same destinations."
    />
  );
}
