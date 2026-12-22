"use client";

import { onAuthStateChanged } from "firebase/auth";
import { useEffect, useState } from "react";
import { Provider } from "react-redux";
import AuthModal from "@/components/auth/AuthModal";
import { auth } from "@/lib/firebase";
import { fetchPlan } from "@/lib/subscription";
import { makeStore } from "@/redux/store";
import { clearUser, setUser } from "@/redux/userSlice";

export default function Providers({ children }: { children: React.ReactNode }) {
  // Lazy initial state: the store is created once per browser session.
  const [store] = useState(makeStore);

  // Keep Redux in sync with Firebase. This fires on page load (already
  // signed in or not), on login, and on logout, so no other code needs to
  // set the user by hand.
  useEffect(() => {
    // Counts auth changes, so a slow plan lookup for an old login (e.g.
    // the user logged out meanwhile) is ignored.
    let latest = 0;
    return onAuthStateChanged(auth, async (user) => {
      const call = ++latest;
      if (!user) {
        store.dispatch(clearUser());
        return;
      }
      // user.loading stays true until the plan is known too, so pages
      // never treat a Premium user as basic for a moment.
      const plan = await fetchPlan(user);
      if (call !== latest) return;
      store.dispatch(setUser({ uid: user.uid, email: user.email, plan }));
    });
  }, [store]);

  return (
    <Provider store={store}>
      {children}
      {/* Rendered once here so any page can open it via openModal(). */}
      <AuthModal />
    </Provider>
  );
}
