import type { Book } from "@/types/book";
import BookCard, { BookCardSkeleton } from "./BookCard";

// A titled, horizontally scrolling row of book cards. `empty` is shown
// instead of the row when loading finished with no books.
export default function BookRow({
  title,
  subtitle,
  books,
  loading,
  error,
  empty,
}: {
  title: string;
  subtitle: string;
  books: Book[];
  loading: boolean;
  error: boolean;
  empty?: { title: string; text: string };
}) {
  return (
    <section>
      <div className="for-you__title">{title}</div>
      <div className="for-you__sub--title">{subtitle}</div>
      {error ? (
        <div className="for-you__error">
          Couldn&apos;t load these books. Please refresh the page.
        </div>
      ) : !loading && books.length === 0 && empty ? (
        <div className="books__empty">
          <div className="books__empty--title">{empty.title}</div>
          <div className="books__empty--text">{empty.text}</div>
        </div>
      ) : (
        <div className="for-you__books">
          {loading
            ? Array.from({ length: 5 }, (_, i) => <BookCardSkeleton key={i} />)
            : books.map((book) => <BookCard key={book.id} book={book} />)}
        </div>
      )}
    </section>
  );
}
