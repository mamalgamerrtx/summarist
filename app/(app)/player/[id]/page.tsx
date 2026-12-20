"use client";

import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import AudioPlayer from "@/components/player/AudioPlayer";
import { fetchBook } from "@/lib/books";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { openModal } from "@/redux/modalSlice";
import type { Book } from "@/types/book";

// Stored with the id it belongs to, so a different book's id shows the
// skeleton instead of the previous book (see the book page).
interface BookResult {
  id: string;
  book: Book | null; // null = no book with this id
  error: boolean;
}

export default function PlayerPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { uid, plan, loading: userLoading } = useAppSelector((s) => s.user);
  const fontSize = useAppSelector((s) => s.player.fontSize);

  const [result, setResult] = useState<BookResult | null>(null);
  const loading = result?.id !== id;
  const book = loading ? null : result.book;

  useEffect(() => {
    const controller = new AbortController();
    fetchBook(id, controller.signal)
      .then((book) => setResult({ id, book, error: false }))
      .catch((err) => {
        if (controller.signal.aborted) return;
        console.error(err);
        setResult({ id, book: null, error: true });
      });
    return () => controller.abort();
  }, [id]);

  // A basic-plan user who opens a premium book's player URL directly is
  // sent to the plans page, same as clicking Read/Listen on the book page.
  const needsUpgrade =
    !!book && !!uid && !userLoading && book.subscriptionRequired && plan === "basic";
  useEffect(() => {
    if (needsUpgrade) router.replace("/choose-plan");
  }, [needsUpgrade, router]);

  if (loading || userLoading || needsUpgrade) {
    return (
      <div className="summary">
        <div className="audio__book--summary" aria-hidden="true">
          <div className="skeleton" style={{ width: "60%", height: 36, marginBottom: 32 }} />
          <div className="skeleton" style={{ width: "100%", height: 400 }} />
        </div>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="inner-book__message">
        {result.error
          ? "Couldn't load this book. Please refresh the page."
          : "Sorry, we couldn't find that book."}
      </div>
    );
  }

  return (
    <>
      <div className="summary">
        <div className="audio__book--summary" style={{ fontSize }}>
          <h1 className="audio__book--summary-title">{book.title}</h1>
          {uid ? (
            <div className="audio__book--summary-text">{book.summary}</div>
          ) : (
            <div className="settings__login--wrapper">
              <Image src="/assets/login.png" alt="" width={1033} height={712} />
              <div className="settings__login--text">
                Log in to your account to read and listen to the book
              </div>
              <button
                className="btn settings__login--btn"
                onClick={() => dispatch(openModal())}
              >
                Login
              </button>
            </div>
          )}
        </div>
      </div>
      <AudioPlayer key={book.id} book={book} />
    </>
  );
}
