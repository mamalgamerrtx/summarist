"use client";

import { useEffect, useState } from "react";

// The API doesn't include durations, so (like the demo) we read them
// from each book's audio file. With preload="metadata" the browser only
// downloads the file's header, not the whole audio.
//
// Results are cached for the session, so a book that appears in several
// places (a card, search, the book page) is only measured once.
const cache = new Map<string, number>();
const pending = new Map<string, Promise<number>>();

function loadDuration(src: string): Promise<number> {
  const cached = cache.get(src);
  if (cached !== undefined) return Promise.resolve(cached);

  let promise = pending.get(src);
  if (!promise) {
    promise = new Promise<number>((resolve, reject) => {
      const audio = new Audio();
      audio.preload = "metadata";
      const done = () => {
        audio.onloadedmetadata = null;
        audio.onerror = null;
        audio.removeAttribute("src"); // stop any further downloading
        audio.load();
      };
      audio.onloadedmetadata = () => {
        const seconds = audio.duration;
        done();
        cache.set(src, seconds);
        resolve(seconds);
      };
      audio.onerror = () => {
        done();
        reject(new Error(`Couldn't read audio duration: ${src}`));
      };
      audio.src = src;
    }).finally(() => pending.delete(src));
    pending.set(src, promise);
  }
  return promise;
}

// Returns the audio's length in seconds, or null while it's loading
// (or if the file couldn't be read).
export function useAudioDuration(src: string | undefined): number | null {
  // Stored with the src it belongs to, so a different src never shows
  // the previous book's duration.
  const [result, setResult] = useState<{ src: string; seconds: number } | null>(
    () => {
      const cached = src ? cache.get(src) : undefined;
      return src && cached !== undefined ? { src, seconds: cached } : null;
    },
  );

  useEffect(() => {
    if (!src) return;
    let cancelled = false;
    loadDuration(src)
      .then((seconds) => {
        if (!cancelled) setResult({ src, seconds });
      })
      .catch((err) => console.warn(err.message));
    return () => {
      cancelled = true;
    };
  }, [src]);

  return result && result.src === src ? result.seconds : null;
}
