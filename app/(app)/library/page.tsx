"use client";

import { useEffect, useState } from "react";
import LoginPrompt from "@/components/auth/LoginPrompt";
import BookRow from "@/components/books/BookRow";
import { getFinished, getLibrary } from "@/lib/library";
import { useAppSelector } from "@/redux/hooks";
import type { Book } from "@/types/book";

// Stored with the uid it belongs to, so after switching accounts the old
// user's books are never shown while the new ones load.
interface Lists {
  uid: string;
  saved: Book[];
  finished: Book[];
  error: boolean;
}

const itemCount = (n: number) => `${n} ${n === 1 ? "item" : "items"}`;

export default function LibraryPage() {
  const { uid, loading: userLoading } = useAppSelector((s) => s.user);
  const [lists, setLists] = useState<Lists | null>(null);

  useEffect(() => {
    if (!uid) return;
    let cancelled = false;
    Promise.all([getLibrary(uid), getFinished(uid)])
      .then(([saved, finished]) => {
        if (!cancelled) setLists({ uid, saved, finished, error: false });
      })
      .catch((err) => {
        console.error("Couldn't load library:", err);
        if (!cancelled) setLists({ uid, saved: [], finished: [], error: true });
      });
    return () => {
      cancelled = true;
    };
  }, [uid]);

  if (!userLoading && !uid) {
    return (
      <div className="row">
        <div className="container">
          <LoginPrompt text="Log in to your account to see your library." />
        </div>
      </div>
    );
  }

  const loading = userLoading || lists?.uid !== uid;
  const current = loading ? null : lists;

  return (
    <div className="row">
      <div className="container">
        <BookRow
          title="Saved Books"
          subtitle={current ? itemCount(current.saved.length) : "Loading…"}
          books={current?.saved ?? []}
          loading={loading}
          error={!!current?.error}
          empty={{
            title: "Save your favorite books!",
            text: "When you save a book, it will appear here.",
          }}
        />
        <BookRow
          title="Finished"
          subtitle={current ? itemCount(current.finished.length) : "Loading…"}
          books={current?.finished ?? []}
          loading={loading}
          error={!!current?.error}
          empty={{
            title: "Done and dusted!",
            text: "When you finish a book, you can find it here later.",
          }}
        />
      </div>
    </div>
  );
}
