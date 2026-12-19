"use client";
import { useEffect, useState } from "react";
import { Bookmark, Check } from "lucide-react";
const key = "atlas-shortlist-v1";
export function readSaved(): string[] {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(value)
      ? value.filter((v: unknown) => typeof v === "string").slice(0, 100)
      : [];
  } catch {
    return [];
  }
}
export function useShortlist() {
  const [ids, setIds] = useState<string[]>([]),
    [ready, setReady] = useState(false),
    [error, setError] = useState("");
  useEffect(() => {
    const sync = () => setIds(readSaved());
    sync();
    setReady(true);
    window.addEventListener("atlas-shortlist", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("atlas-shortlist", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  function toggle(id: string) {
    const current = readSaved(),
      next = current.includes(id)
        ? current.filter((v) => v !== id)
        : [...current, id];
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setIds(next);
      window.dispatchEvent(new Event("atlas-shortlist"));
      setError("");
    } catch {
      setError(
        "Your browser could not save this shortlist. Please enable local storage.",
      );
    }
  }
  return { ids, ready, toggle, error };
}
export function SaveButton({ id }: { id: string }) {
  const { ids, toggle, error } = useShortlist();
  const saved = ids.includes(id);
  return (
    <>
      <button
        type="button"
        onClick={() => toggle(id)}
        className={`save-button ${saved ? "saved" : ""}`}
        aria-pressed={saved}
      >
        {saved ? <Check size={15} /> : <Bookmark size={15} />}{" "}
        {saved ? "Saved" : "Save community"}
      </button>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </>
  );
}
