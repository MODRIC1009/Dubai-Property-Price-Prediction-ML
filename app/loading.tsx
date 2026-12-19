export default function Loading() {
  return (
    <div className="page">
      <div className="skeleton heading-skeleton" />
      <div className="skeleton hero-skeleton" />
      <span role="status" className="muted">
        Loading your next perspective…
      </span>
    </div>
  );
}
