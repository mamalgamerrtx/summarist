"use client";

import Image from "next/image";
import { useAppDispatch } from "@/redux/hooks";
import { openModal } from "@/redux/modalSlice";

// The "Log in to your account to …" picture and button shown on pages
// that need a logged-in user (player, library, settings).
export default function LoginPrompt({ text }: { text: string }) {
  const dispatch = useAppDispatch();
  return (
    <div className="settings__login--wrapper">
      <Image src="/assets/login.png" alt="" width={1033} height={712} />
      <div className="settings__login--text">{text}</div>
      <button
        className="btn settings__login--btn"
        onClick={() => dispatch(openModal())}
      >
        Login
      </button>
    </div>
  );
}
