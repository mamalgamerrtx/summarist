"use client";

import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { AiOutlineClose } from "react-icons/ai";
import { BsFillPersonFill } from "react-icons/bs";
import {
  getAuthErrorMessage,
  login,
  loginAsGuest,
  loginWithGoogle,
  register,
  resetPassword,
} from "@/lib/auth";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { closeModal } from "@/redux/modalSlice";

type Mode = "login" | "signup" | "reset";

const TITLES: Record<Mode, string> = {
  login: "Log in to Summarist",
  signup: "Sign up to Summarist",
  reset: "Reset your password",
};

export default function AuthModal() {
  const isOpen = useAppSelector((state) => state.modal.isOpen);
  // Unmounting on close resets the form, so the modal always opens fresh.
  return isOpen ? <AuthModalContent /> : null;
}

function AuthModalContent() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const pathname = usePathname();

  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const close = () => dispatch(closeModal());

  // Close on Escape and stop the page behind from scrolling.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") dispatch(closeModal());
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [dispatch]);

  const switchMode = (next: Mode) => {
    setMode(next);
    setError(null);
    setMessage(null);
  };

  // Runs a sign-in action, then closes the modal. From the home page the
  // user goes on to /for-you; anywhere else (e.g. a book page) they stay
  // where they were so they can carry on.
  const run = async (action: () => Promise<unknown>) => {
    setLoading(true);
    setError(null);
    try {
      await action();
      close();
      if (pathname === "/") router.push("/for-you");
    } catch (err) {
      setError(getAuthErrorMessage(err));
      setLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (mode === "login") return run(() => login(email, password));
    if (mode === "signup") return run(() => register(email, password));

    setLoading(true);
    setError(null);
    try {
      await resetPassword(email);
      setMessage("Check your email for a link to reset your password.");
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth__wrapper" onClick={close}>
      <div
        className="auth"
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="auth__content">
          <div className="auth__title" id="auth-title">
            {TITLES[mode]}
          </div>

          {error && <div className="auth__error">{error}</div>}
          {message && <div className="auth__message">{message}</div>}

          {mode === "login" && (
            <>
              <button
                className="btn guest__btn--wrapper"
                disabled={loading}
                onClick={() => run(loginAsGuest)}
              >
                <figure className="auth__icon--mask guest__icon--mask">
                  <BsFillPersonFill />
                </figure>
                <div>Login as a Guest</div>
              </button>
              <div className="auth__separator">
                <span className="auth__separator--text">or</span>
              </div>
            </>
          )}

          {mode !== "reset" && (
            <>
              <button
                className="btn google__btn--wrapper"
                disabled={loading}
                onClick={() => run(loginWithGoogle)}
              >
                <figure className="auth__icon--mask google__icon--mask">
                  <Image
                    src="/assets/google.png"
                    alt="google"
                    width={24}
                    height={24}
                  />
                </figure>
                <div>
                  {mode === "login"
                    ? "Login with Google"
                    : "Sign up with Google"}
                </div>
              </button>
              <div className="auth__separator">
                <span className="auth__separator--text">or</span>
              </div>
            </>
          )}

          <form className="auth__main--form" onSubmit={handleSubmit}>
            <input
              className="auth__main--input"
              type="text"
              inputMode="email"
              autoComplete="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {mode !== "reset" && (
              <input
                className="auth__main--input"
                type="password"
                autoComplete={
                  mode === "signup" ? "new-password" : "current-password"
                }
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            )}
            <button className="btn" type="submit" disabled={loading}>
              {loading ? (
                <span className="auth__spinner" aria-label="Loading" />
              ) : mode === "login" ? (
                "Login"
              ) : mode === "signup" ? (
                "Sign up"
              ) : (
                "Send reset password link"
              )}
            </button>
          </form>
        </div>

        {mode === "login" && (
          <button
            className="auth__forgot--password"
            onClick={() => switchMode("reset")}
          >
            Forgot your password?
          </button>
        )}

        <button
          className="auth__switch--btn"
          onClick={() => switchMode(mode === "login" ? "signup" : "login")}
        >
          {mode === "login"
            ? "Don't have an account?"
            : mode === "signup"
              ? "Already have an account?"
              : "Go to login"}
        </button>

        <button className="auth__close--btn" aria-label="Close" onClick={close}>
          <AiOutlineClose />
        </button>
      </div>
    </div>
  );
}
