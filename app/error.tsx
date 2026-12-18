"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="page empty-state">
      <h1>We couldn't load this view.</h1>
      <p>Please try again. Your browser's saved shortlist is unaffected.</p>
      <button className="button primary" onClick={reset}>
        Try again
      </button>
    </div>
  );
}
