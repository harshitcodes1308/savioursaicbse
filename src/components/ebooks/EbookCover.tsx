"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

/**
 * Cover art for a Sidekick e-book, served from Blob by /api/ebooks/<id>/cover.
 * Falls back to a styled title card until that book has been published.
 */
export function EbookCover({ id, name, width, height, style }: { id: string; name: string; width: number; height: number; style?: CSSProperties }) {
  const [failed, setFailed] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  // A server-rendered <img> can fail before React attaches onError; catch that case too.
  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, []);
  const base: CSSProperties = { display: "block", width, height, borderRadius: 8, border: "1px solid var(--bg-border)", flexShrink: 0, ...style };

  if (failed) {
    return (
      <div aria-label={`${name} Sidekick cover`} style={{
        ...base,
        background: "linear-gradient(160deg, #2D81F7 0%, #1F5FC4 100%)",
        color: "#fff", padding: width > 70 ? 10 : 6, boxSizing: "border-box",
        display: "flex", flexDirection: "column", justifyContent: "space-between",
      }}>
        <span style={{ font: `700 ${width > 70 ? 8 : 6}px var(--font-body)`, letterSpacing: ".14em", opacity: 0.8 }}>SIDEKICK</span>
        <span style={{ font: `700 ${width > 70 ? 13 : 9}px/1.15 var(--font-display)` }}>{name}</span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img ref={imgRef} src={`/api/ebooks/${id}/cover`} alt={`${name} Sidekick cover`} width={width} height={height} style={base} onError={() => setFailed(true)} />
  );
}
