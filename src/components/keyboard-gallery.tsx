"use client";

import { useState } from "react";
import { fill, Picture } from "./ui";

/** One big photo and up to four thumbnails that swap it. */
export function KeyboardGallery({
  photos,
  label,
  photoLabel,
}: {
  photos: string[];
  label: string;
  photoLabel: string;
}) {
  const [on, setOn] = useState(0);
  const slots = Array.from({ length: 4 }, (_, i) => photos[i]);
  return (
    <div className="gallery">
      <Picture src={photos[on]} label={label} ratio="4 / 3" className="gallery-main" />
      <div className="thumbs">
        {slots.map((src, i) => (
          <button
            key={i}
            type="button"
            className={i === on ? "thumb-btn on" : "thumb-btn"}
            aria-label={fill(photoLabel, { n: i + 1 })}
            aria-pressed={i === on}
            onClick={() => setOn(i)}
          >
            <Picture src={src} label={String(i + 1)} ratio="1 / 1" />
          </button>
        ))}
      </div>
    </div>
  );
}
