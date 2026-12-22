"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  AiOutlineClockCircle,
  AiOutlineClose,
  AiOutlineMenu,
  AiOutlineSearch,
} from "react-icons/ai";
import BookDuration from "@/components/books/BookDuration";
import BookImage from "@/components/books/BookImage";
import type { Book } from "@/types/book";

const SEARCH_URL =
  "https://us-central1-summaristt.cloudfunctions.net/getBooksByAuthorOrTitle";
const DEBOUNCE_MS = 300;

export default function SearchBar({
  onMenuClick,
}: {
  onMenuClick: () => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Book[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const trimmed = query.trim();

  // Debounce: wait until the user has stopped typing for 300ms, then call
  // the API once. Each keystroke cancels the previous timer, and any
  // request still in flight, so old results never overwrite newer ones.
  useEffect(() => {
    if (!trimmed) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `${SEARCH_URL}?search=${encodeURIComponent(trimmed)}`,
          { signal: controller.signal },
        );
        if (!res.ok) throw new Error(`Search failed: ${res.status}`);
        setResults(await res.json());
        setError(false);
      } catch (err) {
        if (controller.signal.aborted) return;
        console.error(err);
        setResults([]);
        setError(true);
      }
      setLoading(false);
    }, DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [trimmed]);

  // Close the results when clicking anywhere outside the search bar.
  useEffect(() => {
    if (!trimmed) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!wrapperRef.current?.contains(e.target as Node)) setQuery("");
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [trimmed]);

  const handleChange = (value: string) => {
    setQuery(value);
    // Show the loading state right away while the debounce timer runs.
    setLoading(value.trim() !== "");
  };

  const clear = () => handleChange("");

  return (
    <div className="search__background">
      <div className="search__wrapper" ref={wrapperRef}>
        <div className="search__content">
          <div className="search">
            <div className="search__input--wrapper">
              <input
                className="search__input"
                type="text"
                placeholder="Search for books"
                value={query}
                onChange={(e) => handleChange(e.target.value)}
                onKeyDown={(e) => e.key === "Escape" && clear()}
                aria-label="Search for books"
              />
              {query ? (
                <button
                  type="button"
                  className="search__icon"
                  onClick={clear}
                  aria-label="Clear search"
                >
                  <AiOutlineClose />
                </button>
              ) : (
                <div className="search__icon">
                  <AiOutlineSearch />
                </div>
              )}
            </div>
          </div>
          <button
            type="button"
            className="sidebar__toggle--btn"
            onClick={onMenuClick}
            aria-label="Open menu"
          >
            <AiOutlineMenu />
          </button>
        </div>

        {trimmed && (
          <div className="search__books--wrapper">
            {loading ? (
              Array.from({ length: 3 }, (_, i) => (
                <div className="search__book--link" key={i}>
                  <div className="skeleton" style={{ width: 80, height: 80 }} />
                  <div className="search__book--skeleton-text">
                    <div
                      className="skeleton"
                      style={{ width: 160, height: 16 }}
                    />
                    <div
                      className="skeleton"
                      style={{ width: 110, height: 14 }}
                    />
                  </div>
                </div>
              ))
            ) : error ? (
              <div className="search__empty">
                Something went wrong. Please try again.
              </div>
            ) : results.length === 0 ? (
              <div className="search__empty">No books found</div>
            ) : (
              results.map((book) => (
                <Link
                  className="search__book--link"
                  href={`/book/${book.id}`}
                  key={book.id}
                  onClick={clear}
                >
                  <BookImage src={book.imageLink} alt={book.title} size={80} />
                  <div>
                    <div className="search__book--title">{book.title}</div>
                    <div className="search__book--author">{book.author}</div>
                    <div className="search__book--duration">
                      <AiOutlineClockCircle />
                      <BookDuration audioLink={book.audioLink} />
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
