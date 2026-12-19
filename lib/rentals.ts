import { unstable_cache } from "next/cache";
import snapshot from "./generated/rental-benchmarks.json";
import { rentalSnapshot } from "./rental-validation";

const repo = "https://huggingface.co/datasets/datadubai/dubai-real-estate-dld";
async function boundedText(url: string) {
  const r = await fetch(url, {
    signal: AbortSignal.timeout(8000),
    cache: "no-store",
  });
  if (!r.ok || Number(r.headers.get("content-length")) > 2000000)
    throw new Error("Source unavailable");
  const reader = r.body?.getReader();
  if (!reader) throw new Error("Empty response");
  let size = 0;
  const chunks: Uint8Array[] = [];
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 2000000) {
      await reader.cancel();
      throw new Error("Source too large");
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString("utf8");
}
export const rentalData = unstable_cache(
  async () => {
    const checkedAt = new Date().toISOString();
    try {
      const metadata = JSON.parse(
        await boundedText(
          "https://huggingface.co/api/datasets/datadubai/dubai-real-estate-dld",
        ),
      );
      if (!/^[a-f0-9]{40}$/.test(metadata.sha))
        throw new Error("Invalid revision");
      const base = `${repo}/resolve/${metadata.sha}`;
      const [csv, readme] = await Promise.all([
        boundedText(`${base}/data/community_bedrooms.csv`),
        boundedText(`${base}/README.md`),
      ]);
      const data = rentalSnapshot(csv, readme, metadata.sha);
      if (data.dataThrough < snapshot.dataThrough)
        throw new Error("Source date regressed");
      return {
        ...data,
        checkedAt,
        storage: "refreshed_source",
        degraded: false,
      };
    } catch {
      return {
        ...snapshot,
        checkedAt,
        storage: "versioned_snapshot",
        degraded: true,
      };
    }
  },
  ["rental-evidence-v2"],
  { revalidate: 21600 },
);
