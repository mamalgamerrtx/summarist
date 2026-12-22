import { getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

// Only used to check Firebase ID tokens, which needs just the (public)
// project ID: no service account key is required for this.
const app =
  getApps()[0] ??
  initializeApp({ projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID });

export class AuthError extends Error {}

// Reads "Authorization: Bearer <Firebase ID token>" and returns the
// verified user. The uid comes from the token, never from the request
// body, so one user can't act as another.
export async function requireUser(request: Request) {
  const header = request.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) throw new AuthError("Not logged in");
  try {
    const decoded = await getAuth(app).verifyIdToken(token);
    return { uid: decoded.uid, email: decoded.email ?? null };
  } catch {
    throw new AuthError("Invalid or expired login");
  }
}
