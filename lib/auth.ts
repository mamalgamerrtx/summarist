import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import { FirebaseError } from "firebase/app";
import { auth } from "./firebase";

// The guest account was created by hand in the Firebase console.
const GUEST_EMAIL = "guest@gmail.com";
const GUEST_PASSWORD = "guest123";

export const register = (email: string, password: string) =>
  createUserWithEmailAndPassword(auth, email, password);

export const login = (email: string, password: string) =>
  signInWithEmailAndPassword(auth, email, password);

export const loginAsGuest = () => login(GUEST_EMAIL, GUEST_PASSWORD);

export const loginWithGoogle = () =>
  signInWithPopup(auth, new GoogleAuthProvider());

export const resetPassword = (email: string) =>
  sendPasswordResetEmail(auth, email);

export const logout = () => signOut(auth);

// Turns Firebase error codes into messages a user can understand.
// Returns null for errors that should be ignored silently.
export function getAuthErrorMessage(error: unknown): string | null {
  if (!(error instanceof FirebaseError)) {
    return "Something went wrong. Please try again.";
  }

  switch (error.code) {
    case "auth/invalid-email":
    case "auth/missing-email":
      return "Invalid email";
    case "auth/missing-password":
      return "Please enter a password";
    case "auth/weak-password":
      return "Password should be at least 6 characters";
    case "auth/email-already-in-use":
      return "Email already in use";
    case "auth/user-not-found":
      return "User not found";
    case "auth/wrong-password":
      return "Incorrect password";
    // Newer Firebase projects hide whether the email exists, so a missing
    // user and a wrong password both come back as this code.
    case "auth/invalid-credential":
      return "User not found or incorrect password";
    case "auth/too-many-requests":
      return "Too many attempts. Please try again later.";
    case "auth/network-request-failed":
      return "Network error. Check your connection.";
    // The user closed the Google popup themselves: not an error.
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return null;
    case "auth/popup-blocked":
      return "Your browser blocked the Google popup. Allow popups and try again.";
    // This site's domain isn't in Firebase's Authorized domains list.
    case "auth/unauthorized-domain":
      return "Google login isn't enabled for this website address yet.";
    case "auth/operation-not-allowed":
      return "This login method isn't enabled.";
    default:
      // Log the code so unexpected errors can be tracked down.
      console.error("Auth error:", error.code);
      return "Something went wrong. Please try again.";
  }
}
