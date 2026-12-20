"use client";

import { onAuthStateChanged } from "firebase/auth";
import { useEffect, useState } from "react";
import { Provider } from "react-redux";
import AuthModal from "@/components/auth/AuthModal";
import { auth } from "@/lib/firebase";
import { makeStore } from "@/redux/store";
import { clearUser, setUser } from "@/redux/userSlice";

export default function Providers({ children }: { children: React.ReactNode }) {
  // Lazy initial state: the store is created once per browser session.
  const [store] = useState(makeStore);

  // Keep Redux in sync with Firebase. This fires on page load (already
  // signed in or not), on login, and on logout, so no other code needs to
  // set the user by hand.
  useEffect(() => {
    return onAuthStateChanged(auth, (user) => {
      if (user) {
        store.dispatch(setUser({ uid: user.uid, email: user.email }));
      } else {
        store.dispatch(clearUser());
      }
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
