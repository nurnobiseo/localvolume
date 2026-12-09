"use client";
import { useEffect, useState } from "react";
import { COLLECTION_EVENT, isSaved, toggleSaved } from "../lib/collection";

/** Star toggle that saves a keyword to the local collection
 *  (localStorage only — nothing leaves the browser). */
export default function SaveButton({
  kw,
  volume,
  diff,
}: {
  kw: string;
  volume: number;
  diff: number;
}) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSaved(isSaved(kw));
  }, [kw]);

  useEffect(() => {
    const sync = () => setSaved(isSaved(kw));
    window.addEventListener(COLLECTION_EVENT, sync);
    return () => window.removeEventListener(COLLECTION_EVENT, sync);
  }, [kw]);

  return (
    <button
      type="button"
      title={saved ? "Remove from My Collection" : "Save to My Collection"}
      aria-label={saved ? `Remove ${kw} from collection` : `Save ${kw} to collection`}
      aria-pressed={saved}
      onClick={() => {
        setSaved(toggleSaved({ kw, volume, diff }));
      }}
      className={`inline-block px-1 text-base leading-none ${
        saved ? "text-accent" : "text-muted hover:text-accent"
      }`}
    >
      {saved ? "★" : "☆"}
    </button>
  );
}
