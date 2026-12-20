import { FirebaseError } from "firebase/app";
import {
  deleteDoc,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import type { Book } from "@/types/book";
import { db } from "./firebase";

// Saved books live at users/{uid}/library/{bookId}. The whole book is
// stored so the Library page (Phase 10) can show cards without fetching
// every book from the API again.
const libraryDoc = (uid: string, bookId: string) =>
  doc(db, "users", uid, "library", bookId);

export async function isInLibrary(uid: string, bookId: string) {
  const snap = await getDoc(libraryDoc(uid, bookId));
  return snap.exists();
}

export const addToLibrary = (uid: string, book: Book) =>
  setDoc(libraryDoc(uid, book.id), { ...book, savedAt: serverTimestamp() });

export const removeFromLibrary = (uid: string, bookId: string) =>
  deleteDoc(libraryDoc(uid, bookId));

export function getLibraryErrorMessage(error: unknown) {
  if (error instanceof FirebaseError && error.code === "permission-denied") {
    return "Couldn't save: Firestore security rules are blocking this.";
  }
  return "Couldn't update your library. Please try again.";
}
