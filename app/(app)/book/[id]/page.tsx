"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  AiOutlineClockCircle,
  AiOutlineRead,
  AiOutlineStar,
} from "react-icons/ai";
import { BsBookmark, BsBookmarkFill } from "react-icons/bs";
import { HiOutlineLightBulb, HiOutlineMicrophone } from "react-icons/hi";
import BookImage from "@/components/books/BookImage";
import {
  addToLibrary,
  getLibraryErrorMessage,
  isInLibrary,
  removeFromLibrary,
} from "@/lib/library";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { openModal } from "@/redux/modalSlice";
import type { Book } from "@/types/book";

const API = "https://us-central1-summaristt.cloudfunctions.net/getBook";

// Results are stored together with the id they belong to. When you go
// from one book page to another (e.g. via search), React reuses this
// component, so "is this result for the current id?" is how we know
// we're loading instead of showing the previous book.
interface BookResult {
  id: string;
  book: Book | null; // null = no book with this id
  error: boolean;
}

interface SavedResult {
  key: string; // `${uid}/${bookId}`
  saved: boolean;
}

export default function BookPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { uid, plan, loading: userLoading } = useAppSelector((s) => s.user);

  const [result, setResult] = useState<BookResult | null>(null);
  const [savedResult, setSavedResult] = useState<SavedResult | null>(null);
  const [saving, setSaving] = useState(false);
  const [libraryError, setLibraryError] = useState<string | null>(null);

  const loading = result?.id !== id;
  const book = loading ? null : result.book;

  // Load the book.
  useEffect(() => {
    const controller = new AbortController();
    (async () => {
      try {
        const res = await fetch(`${API}?id=${encodeURIComponent(id)}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`getBook: ${res.status}`);
        // An unknown id comes back as 200 with an EMPTY body (not a 404),
        // and res.json() would throw on that, so read the text first.
        const text = await res.text();
        setResult({ id, book: text ? JSON.parse(text) : null, error: false });
      } catch (err) {
        if (controller.signal.aborted) return;
        console.error(err);
        setResult({ id, book: null, error: true });
      }
    })();
    return () => controller.abort();
  }, [id]);

  // Check whether this book is already in the user's library.
  const savedKey = uid ? `${uid}/${id}` : null;
  useEffect(() => {
    if (!uid) return;
    let cancelled = false;
    isInLibrary(uid, id)
      .then((saved) => {
        if (!cancelled) setSavedResult({ key: `${uid}/${id}`, saved });
      })
      .catch((err) => console.error("Library check failed:", err));
    return () => {
      cancelled = true;
    };
  }, [uid, id]);
  const saved = savedResult?.key === savedKey && savedResult.saved;

  const handleReadOrListen = () => {
    if (userLoading || !book) return; // still finding out who's logged in
    if (!uid) return dispatch(openModal());
    if (book.subscriptionRequired && plan === "basic") {
      return router.push("/choose-plan");
    }
    router.push(`/player/${book.id}`);
  };

  const handleLibrary = async () => {
    if (userLoading || !book) return;
    if (!uid) return dispatch(openModal());
    setSaving(true);
    setLibraryError(null);
    try {
      if (saved) await removeFromLibrary(uid, book.id);
      else await addToLibrary(uid, book);
      setSavedResult({ key: `${uid}/${book.id}`, saved: !saved });
    } catch (err) {
      console.error(err);
      setLibraryError(getLibraryErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="row">
      <div className="container">
        {loading ? (
          <BookPageSkeleton />
        ) : !book ? (
          <div className="inner-book__message">
            {result.error
              ? "Couldn't load this book. Please refresh the page."
              : "Sorry, we couldn't find that book."}
          </div>
        ) : (
          <div className="inner__wrapper">
            <div className="inner__book">
              <h1 className="inner-book__title">
                {book.title}
                {book.subscriptionRequired && " (Premium)"}
              </h1>
              <div className="inner-book__author">{book.author}</div>
              <div className="inner-book__sub--title">{book.subTitle}</div>

              <div className="inner-book__wrapper">
                <div className="inner-book__description--wrapper">
                  <div className="inner-book__description">
                    <AiOutlineStar />
                    <span>
                      {book.averageRating}&nbsp;({book.totalRating}&nbsp;ratings)
                    </span>
                  </div>
                  <div className="inner-book__description">
                    <AiOutlineClockCircle />
                    {/* Real duration is filled in during Phase 8. */}
                    <span>--:--</span>
                  </div>
                  <div className="inner-book__description">
                    <HiOutlineMicrophone />
                    <span>{book.type}</span>
                  </div>
                  <div className="inner-book__description">
                    <HiOutlineLightBulb />
                    <span>{book.keyIdeas} Key ideas</span>
                  </div>
                </div>
              </div>

              <div className="inner-book__read--btn-wrapper">
                <button
                  className="inner-book__read--btn"
                  onClick={handleReadOrListen}
                  disabled={userLoading}
                >
                  <AiOutlineRead />
                  <span>Read</span>
                </button>
                <button
                  className="inner-book__read--btn"
                  onClick={handleReadOrListen}
                  disabled={userLoading}
                >
                  <HiOutlineMicrophone />
                  <span>Listen</span>
                </button>
              </div>

              <button
                className="inner-book__bookmark"
                onClick={handleLibrary}
                disabled={userLoading || saving}
              >
                {saved ? <BsBookmarkFill /> : <BsBookmark />}
                <span>
                  {saved ? "Saved in My Library" : "Add title to My Library"}
                </span>
              </button>
              {libraryError && (
                <div className="inner-book__error">{libraryError}</div>
              )}

              <h2 className="inner-book__secondary--title">
                What&apos;s it about?
              </h2>
              <div className="inner-book__tags--wrapper">
                {book.tags.map((tag) => (
                  <div className="inner-book__tag" key={tag}>
                    {tag}
                  </div>
                ))}
              </div>
              <p className="inner-book__book--description">
                {book.bookDescription}
              </p>

              <h2 className="inner-book__secondary--title">About the author</h2>
              <p className="inner-book__author--description">
                {book.authorDescription}
              </p>
            </div>

            <div className="inner-book__img--wrapper">
              <BookImage src={book.imageLink} alt={book.title} size={300} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function BookPageSkeleton() {
  return (
    <div className="inner__wrapper" aria-hidden="true">
      <div className="inner__book">
        <div className="skeleton" style={{ width: "70%", height: 38, marginBottom: 16 }} />
        <div className="skeleton" style={{ width: 160, height: 18, marginBottom: 16 }} />
        <div className="skeleton" style={{ width: "85%", height: 24, marginBottom: 24 }} />
        <div className="skeleton" style={{ width: "100%", height: 94, marginBottom: 24 }} />
        <div className="skeleton" style={{ width: 304, height: 48, marginBottom: 24 }} />
        <div className="skeleton" style={{ width: 240, height: 22, marginBottom: 40 }} />
        <div className="skeleton" style={{ width: "100%", height: 200 }} />
      </div>
      <div className="inner-book__img--wrapper">
        <div className="skeleton" style={{ width: 300, height: 300 }} />
      </div>
    </div>
  );
}
