"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { openModal } from "@/redux/modalSlice";

// A Login button for server components (like the home page) to drop in.
// Logged out: opens the auth modal. Logged in: goes straight to /for-you.
export default function LoginButton({
  className,
  as = "button",
  children = "Login",
}: {
  className?: string;
  as?: "button" | "li";
  children?: ReactNode;
}) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const uid = useAppSelector((state) => state.user.uid);

  const handleClick = () => {
    if (uid) router.push("/for-you");
    else dispatch(openModal());
  };

  if (as === "li") {
    return (
      <li className={className} onClick={handleClick}>
        {children}
      </li>
    );
  }
  return (
    <button className={className} onClick={handleClick}>
      {children}
    </button>
  );
}
