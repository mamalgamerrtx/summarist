import { FirebaseError } from "firebase/app";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import type { Book } from "@/types/book";
import { db } from "./firebase";

// Per-user book lists in Firestore:
//   users/{uid}/library/{bookId}   books saved with "Add title to My Library"
//   users/{uid}/finished/{bookId}  books whose audio was played to the end
// The whole book is stored, so the Library page can show cards without
// fetching every book from the API again.
type ListName = "library" | "finished";

const bookDoc = (uid: string, list: ListName, bookId: string) =>
  doc(db, "users", uid, list, bookId);

async function listBooks(uid: string, list: ListName): Promise<Book[]> {
  const snap = await getDocs(
    query(collection(db, "users", uid, list), orderBy("savedAt", "desc")),
  );
  // Drop the Firestore-only savedAt field so these are plain Books.
  return snap.docs.map((d) => {
    const book = { ...d.data() };
    delete book.savedAt;
    return book as Book;
  });
}

export async function isInLibrary(uid: string, bookId: string) {
  const snap = await getDoc(bookDoc(uid, "library", bookId));
  return snap.exists();
}

export const addToLibrary = (uid: string, book: Book) =>
  setDoc(bookDoc(uid, "library", book.id), {
    ...book,
    savedAt: serverTimestamp(),
  });

export const removeFromLibrary = (uid: string, bookId: string) =>
  deleteDoc(bookDoc(uid, "library", bookId));

export const getLibrary = (uid: string) => listBooks(uid, "library");

// Called when a book's audio reaches the end. Re-finishing a book just
// moves it to the top of the list.
export const markFinished = (uid: string, book: Book) =>
  setDoc(bookDoc(uid, "finished", book.id), {
    ...book,
    savedAt: serverTimestamp(),
  });

export const getFinished = (uid: string) => listBooks(uid, "finished");

export function getLibraryErrorMessage(error: unknown) {
  if (error instanceof FirebaseError && error.code === "permission-denied") {
    return "Couldn't save: Firestore security rules are blocking this.";
  }
  return "Couldn't update your library. Please try again.";
}
