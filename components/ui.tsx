import Link from "next/link";
import { CommunityPhoto } from "./community-photo";
import { ArrowUpRight, MapPin } from "lucide-react";
import { type Community, emirateName } from "@/lib/atlas";
export function PageHeading({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {children}
    </div>
  );
}
export function CommunityCard({
  community: c,
  children,
}: {
  community: Community;
  children?: React.ReactNode;
}) {
  return (
    <article className="community-card">
      <CommunityPhoto id={c.id} />
      <div className="community-card-body">
        <Link className="card-title" href={`/communities/${c.id}`}>
          <h3>{c.name}</h3>
          <ArrowUpRight size={18} />
        </Link>
        <p>{c.description}</p>
        <div className="tags">
          {c.tags.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
        {children}
      </div>
    </article>
  );
}
export function EmptyState({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="empty-state">
      <MapPin size={28} />
      <h3>{title}</h3>
      <div>{children}</div>
    </div>
  );
}
