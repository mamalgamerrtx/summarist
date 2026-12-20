"use client";

// TEMPORARY placeholder so the post-login redirect has somewhere to land.
// Phase 5 replaces it with the real For You page.

import LoginButton from "@/components/auth/LoginButton";
import { logout } from "@/lib/auth";
import { useAppSelector } from "@/redux/hooks";

export default function ForYouPage() {
  const { email, loading } = useAppSelector((state) => state.user);

  return (
    <div className="row" style={{ padding: "40px 24px" }}>
      <h1 className="section__title">For You (placeholder)</h1>
      {loading ? (
        <p>Checking login…</p>
      ) : email ? (
        <>
          <p style={{ marginBottom: 16 }}>Logged in as {email}</p>
          <button className="btn home__cta--btn" onClick={logout}>
            Logout
          </button>
        </>
      ) : (
        <>
          <p style={{ marginBottom: 16 }}>You are logged out.</p>
          <LoginButton className="btn home__cta--btn" />
        </>
      )}
    </div>
  );
}
