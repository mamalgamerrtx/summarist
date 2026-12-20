import type { Book } from "@/types/book";

const API = "https://us-central1-summaristt.cloudfunctions.net";

// Fetches one book. Returns null when no book has this id: the API
// answers an unknown id with 200 and an EMPTY body (not a 404), and
// res.json() would throw on that, so the text is read first.
export async function fetchBook(
  id: string,
  signal?: AbortSignal,
): Promise<Book | null> {
  const res = await fetch(`${API}/getBook?id=${encodeURIComponent(id)}`, {
    signal,
  });
  if (!res.ok) throw new Error(`getBook: ${res.status}`);
  const text = await res.text();
  return text ? (JSON.parse(text) as Book) : null;
}
