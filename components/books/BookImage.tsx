"use client";

import { useState } from "react";

// Book covers come from Firebase Storage (an external domain), so this
// uses a plain <img> instead of next/image. A grey shimmer shows until the
// image has loaded.
export default function BookImage({
  src,
  alt,
  size,
  className = "",
}: {
  src: string;
  alt: string;
  size: number;
  className?: string;
}) {
  const [loaded, setLoaded] = useState(false);

  return (
    <figure
      className={`book__image--wrapper ${className}`}
      style={{ width: size, height: size, minWidth: size }}
    >
      {!loaded && <div className="skeleton book__image--skeleton" />}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="book__image"
        src={src}
        alt={alt}
        style={{ display: loaded ? "block" : "none" }}
        onLoad={() => setLoaded(true)}
        // If the browser already had it cached, onLoad may have fired
        // before React attached the handler.
        ref={(img) => {
          if (img?.complete && img.naturalWidth > 0) setLoaded(true);
        }}
      />
    </figure>
  );
}
