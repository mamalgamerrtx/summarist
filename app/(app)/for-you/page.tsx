"use client";

import { useEffect, useState } from "react";
import BookRow from "@/components/books/BookRow";
import SelectedBook, {
  SelectedBookSkeleton,
} from "@/components/books/SelectedBook";
import type { Book } from "@/types/book";

const API = "https://us-central1-summaristt.cloudfunctions.net/getBooks";

// Each section loads and fails on its own, so one slow or broken request
// doesn't hold up the others.
interface Section<T> {
  data: T;
  loading: boolean;
  error: boolean;
}

const initial = <T,>(data: T): Section<T> => ({
  data,
  loading: true,
  error: false,
});

export default function ForYouPage() {
  const [selected, setSelected] = useState(initial<Book | null>(null));
  const [recommended, setRecommended] = useState(initial<Book[]>([]));
  const [suggested, setSuggested] = useState(initial<Book[]>([]));

  useEffect(() => {
    const controller = new AbortController();

    const load = async <T,>(
      status: string,
      setter: (s: Section<T>) => void,
      pick: (json: Book[]) => T,
      empty: T,
    ) => {
      try {
        const res = await fetch(`${API}?status=${status}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`getBooks ${status}: ${res.status}`);
        setter({ data: pick(await res.json()), loading: false, error: false });
      } catch (err) {
        if (controller.signal.aborted) return;
        console.error(err);
        setter({ data: empty, loading: false, error: true });
      }
    };

    // The PDF says "selected" returns one book, but the API actually
    // returns an array with one book in it, so take the first item.
    load("selected", setSelected, (json) => json[0] ?? null, null);
    load("recommended", setRecommended, (json) => json, []);
    load("suggested", setSuggested, (json) => json, []);

    return () => controller.abort();
  }, []);

  return (
    <div className="row">
      <div className="container">
        <div className="for-you__wrapper">
          <section>
            <div className="for-you__title">Selected just for you</div>
            {selected.loading ? (
              <SelectedBookSkeleton />
            ) : selected.data ? (
              <SelectedBook book={selected.data} />
            ) : (
              <div className="for-you__error">
                Couldn&apos;t load the selected book. Please refresh the page.
              </div>
            )}
          </section>

          <BookRow
            title="Recommended For You"
            subtitle="We think you’ll like these"
            books={recommended.data}
            loading={recommended.loading}
            error={recommended.error}
          />

          <BookRow
            title="Suggested Books"
            subtitle="Browse those books"
            books={suggested.data}
            loading={suggested.loading}
            error={suggested.error}
          />
        </div>
      </div>
    </div>
  );
}
