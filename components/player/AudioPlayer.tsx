"use client";

import { useRef, useState } from "react";
import { BsFillPauseFill, BsFillPlayFill } from "react-icons/bs";
import { MdForward10, MdReplay10 } from "react-icons/md";
import BookImage from "@/components/books/BookImage";
import type { Book } from "@/types/book";

const SKIP_SECONDS = 10;

export function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

// The fixed bar at the bottom of the player page. Render it with
// key={book.id} so its state starts fresh for every book.
export default function AudioPlayer({ book }: { book: Book }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      // play() returns a promise that rejects if the browser blocks it.
      // isPlaying follows the element's play/pause events, so the icon
      // stays correct either way.
      audio.play().catch((err) => console.warn("Audio couldn't play:", err));
    } else {
      audio.pause();
    }
  };

  const seekTo = (time: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    const max = duration || audio.duration || 0;
    audio.currentTime = Math.min(Math.max(time, 0), max);
    setCurrentTime(audio.currentTime);
  };

  // Reads the element's live position, so quick repeated presses each
  // move a further 10 seconds instead of reusing the last rendered time.
  const skip = (seconds: number) =>
    seekTo((audioRef.current?.currentTime ?? 0) + seconds);

  const progress = duration ? (currentTime / duration) * 100 : 0;

  return (
    <div className="audio__wrapper">
      <audio
        ref={audioRef}
        src={book.audioLink}
        preload="metadata"
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
      />

      <div className="audio__track--wrapper">
        <div className="audio__track--image-mask">
          <BookImage src={book.imageLink} alt={book.title} size={48} />
        </div>
        <div className="audio__track--details-wrapper">
          <div className="audio__track--title">{book.title}</div>
          <div className="audio__track--author">{book.author}</div>
        </div>
      </div>

      <div className="audio__controls--wrapper">
        <div className="audio__controls">
          <button
            className="audio__controls--btn"
            onClick={() => skip(-SKIP_SECONDS)}
            aria-label="Back 10 seconds"
          >
            <MdReplay10 />
          </button>
          <button
            className="audio__controls--btn audio__controls--btn-play"
            onClick={togglePlay}
            aria-label={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? (
              <BsFillPauseFill className="audio__pause-icon" />
            ) : (
              <BsFillPlayFill />
            )}
          </button>
          <button
            className="audio__controls--btn"
            onClick={() => skip(SKIP_SECONDS)}
            aria-label="Forward 10 seconds"
          >
            <MdForward10 />
          </button>
        </div>
      </div>

      <div className="audio__progress--wrapper">
        <div className="audio__time">{formatTime(currentTime)}</div>
        <input
          type="range"
          className="audio__progress--bar"
          min={0}
          max={duration || 0}
          step="any"
          value={currentTime}
          onChange={(e) => seekTo(Number(e.target.value))}
          aria-label="Seek"
          style={{
            background: `linear-gradient(to right, #2bd97c ${progress}%, #6d787d ${progress}%)`,
          }}
        />
        <div className="audio__time">{formatTime(duration)}</div>
      </div>
    </div>
  );
}
