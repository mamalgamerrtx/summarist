import Link from "next/link";
import { AiOutlineClockCircle, AiOutlineStar } from "react-icons/ai";
import type { Book } from "@/types/book";
import BookDuration from "./BookDuration";
import BookImage from "./BookImage";

export default function BookCard({ book }: { book: Book }) {
  return (
    <Link className="book-card" href={`/book/${book.id}`}>
      {/* The "book pill": only shown for books that need a subscription. */}
      {book.subscriptionRequired && <div className="book__pill">Premium</div>}
      <BookImage src={book.imageLink} alt={book.title} size={172} />
      <div className="book-card__title">{book.title}</div>
      <div className="book-card__author">{book.author}</div>
      <div className="book-card__sub-title">{book.subTitle}</div>
      <div className="book-card__details-wrapper">
        <div className="book-card__details">
          <AiOutlineClockCircle />
          <BookDuration audioLink={book.audioLink} />
        </div>
        <div className="book-card__details">
          <AiOutlineStar />
          <span>{book.averageRating}</span>
        </div>
      </div>
    </Link>
  );
}

export function BookCardSkeleton() {
  return (
    <div className="book-card book-card--skeleton" aria-hidden="true">
      <div
        className="skeleton"
        style={{ width: 172, height: 172, marginBottom: 8 }}
      />
      <div
        className="skeleton"
        style={{ width: "90%", height: 18, marginBottom: 8 }}
      />
      <div
        className="skeleton"
        style={{ width: "60%", height: 14, marginBottom: 8 }}
      />
      <div
        className="skeleton"
        style={{ width: "80%", height: 30, marginBottom: 8 }}
      />
      <div className="skeleton" style={{ width: "50%", height: 14 }} />
    </div>
  );
}
