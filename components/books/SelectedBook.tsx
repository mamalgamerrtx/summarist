import Link from "next/link";
import { BsFillPlayFill } from "react-icons/bs";
import type { Book } from "@/types/book";
import BookDuration from "./BookDuration";
import BookImage from "./BookImage";

export default function SelectedBook({ book }: { book: Book }) {
  return (
    <Link className="selected__book" href={`/book/${book.id}`}>
      <div className="selected__book--sub-title">{book.subTitle}</div>
      <div className="selected__book--line" />
      <div className="selected__book--content">
        <BookImage src={book.imageLink} alt={book.title} size={140} />
        <div className="selected__book--text">
          <div className="selected__book--title">{book.title}</div>
          <div className="selected__book--author">{book.author}</div>
          <div className="selected__book--duration-wrapper">
            <div className="selected__book--icon">
              <BsFillPlayFill />
            </div>
            <div className="selected__book--duration">
              <BookDuration audioLink={book.audioLink} format="words" />
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}

export function SelectedBookSkeleton() {
  return (
    <div className="skeleton selected__book--skeleton" aria-hidden="true" />
  );
}
