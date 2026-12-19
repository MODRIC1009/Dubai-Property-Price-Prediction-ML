"use client";
import Link from "next/link";
import { useShortlist, SaveButton } from "@/components/shortlist";
import { communities } from "@/lib/atlas";
import { PageHeading, CommunityCard, EmptyState } from "@/components/ui";
export default function Page() {
  const { ids, ready } = useShortlist();
  const items = communities.filter((c) => ids.includes(c.id));
  return (
    <div className="page">
      <PageHeading
        eyebrow="PLACES TO COME BACK TO"
        title="Your shortlist."
        description="Saved on this browser, on this device. No account or personal details required."
      />
      {!ready ? (
        <p>Loading your shortlist…</p>
      ) : !items.length ? (
        <EmptyState title="Your next chapter starts with a place.">
          <p>
            Save communities as you explore to keep your favourites together.
          </p>
          <Link href="/explore" className="button primary">
            Explore communities
          </Link>
        </EmptyState>
      ) : (
        <>
          <Link
            href={`/compare?ids=${items
              .slice(0, 3)
              .map((c) => c.id)
              .join(",")}`}
            className="button secondary"
          >
            Compare {Math.min(3, items.length)} saved communities
          </Link>
          <div className="community-grid section">
            {items.map((c) => (
              <CommunityCard key={c.id} community={c}>
                <SaveButton id={c.id} />
              </CommunityCard>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
