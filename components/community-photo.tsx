"use client";
import { useEffect, useRef, useState } from "react";
import photos from "@/lib/community-photos.json";
export function CommunityPhoto({ id, hero = false }: { id: string; hero?: boolean }) {
  const [failed, setFailed] = useState(false);
  const photo = photos[id as keyof typeof photos];
  const image = useRef<HTMLImageElement>(null);
  useEffect(() => {
    if (image.current?.complete && image.current.naturalWidth === 0) setFailed(true);
  }, [photo?.src]);
  if (!photo) return null;
  return <figure className={`community-photo${hero ? " photo-hero" : ""}`}>
    <div className="photo-frame">
      {failed ? <div className="photo-unavailable">Image temporarily unavailable. Open the photo source below.</div> :
        <img ref={image} src={photo.src} alt={photo.caption} width={photo.width} height={photo.height}
          loading={hero ? "eager" : "lazy"} decoding="async" referrerPolicy="no-referrer" onError={() => setFailed(true)} />}
      {(photo.contextual || photo.kind === "illustration") && <span className="photo-context">{photo.contextual ? "Regional context" : "Illustration"}</span>}
    </div>
    <figcaption>
      <span>{photo.caption}</span>
      <details><summary>Photo credit</summary>
        <p><a href={photo.source} target="_blank" rel="noreferrer">Original image</a> by {photo.author}. <a href={photo.licenseUrl} target="_blank" rel="noreferrer">{photo.license}</a>. Displayed to fit; source image may predate current development. Hosted by Wikimedia Commons.</p>
      </details>
    </figcaption>
  </figure>;
}
