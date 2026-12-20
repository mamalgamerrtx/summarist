"use client";

import { formatDurationWords, formatTime } from "@/lib/format";
import { useAudioDuration } from "@/lib/useAudioDuration";

// A book's audio length, e.g. "04:52" (or "4 mins 52 secs" with
// format="words"). Shows "--:--" until the audio file's header loads.
export default function BookDuration({
  audioLink,
  format = "clock",
}: {
  audioLink: string;
  format?: "clock" | "words";
}) {
  const seconds = useAudioDuration(audioLink);
  if (seconds === null) {
    return (
      <span className="book-duration--loading">
        {format === "words" ? "-- mins -- secs" : "--:--"}
      </span>
    );
  }
  return (
    <span>
      {format === "words" ? formatDurationWords(seconds) : formatTime(seconds)}
    </span>
  );
}
