"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import {
  AiOutlineHome,
  AiOutlineQuestionCircle,
  AiOutlineSearch,
  AiOutlineSetting,
} from "react-icons/ai";
import { BsBookmark } from "react-icons/bs";
import { FiLogIn, FiLogOut } from "react-icons/fi";
import { RiBallPenLine } from "react-icons/ri";
import { RxLetterCaseCapitalize } from "react-icons/rx";
import { logout } from "@/lib/auth";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { openModal } from "@/redux/modalSlice";
import { FONT_SIZES, setFontSize } from "@/redux/playerSlice";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const dispatch = useAppDispatch();
  const uid = useAppSelector((state) => state.user.uid);
  const fontSize = useAppSelector((state) => state.player.fontSize);
  // The player page has a fixed audio bar at the bottom and its own
  // font-size controls in the sidebar.
  const onPlayer = usePathname().startsWith("/player/");

  const handleAuthClick = () => {
    onClose();
    if (uid) logout();
    else dispatch(openModal());
  };

  return (
    <>
      {/* Dark backdrop behind the sidebar on mobile; clicking it closes. */}
      <div
        className={`sidebar__overlay${isOpen ? "" : " sidebar__overlay--hidden"}`}
        onClick={onClose}
      />
      <nav
        className={`sidebar${isOpen ? " sidebar--open" : ""}${onPlayer ? " sidebar--player" : ""}`}
      >
        <Link href="/" className="sidebar__logo" onClick={onClose}>
          <Image
            src="/assets/logo.png"
            alt="Summarist home"
            width={495}
            height={114}
          />
        </Link>
        <div className="sidebar__wrapper">
          <div className="sidebar__top">
            <SidebarLink
              href="/for-you"
              icon={<AiOutlineHome />}
              onNavigate={onClose}
            >
              For you
            </SidebarLink>
            <SidebarLink
              href="/library"
              icon={<BsBookmark />}
              onNavigate={onClose}
            >
              My Library
            </SidebarLink>
            <SidebarItem icon={<RiBallPenLine />} disabled>
              Highlights
            </SidebarItem>
            <SidebarItem icon={<AiOutlineSearch />} disabled>
              Search
            </SidebarItem>
            {onPlayer && (
              <div className="sidebar__font--size-wrapper">
                {FONT_SIZES.map((size, i) => (
                  <button
                    key={size}
                    type="button"
                    className={`sidebar__font--size-icon${size === fontSize ? " sidebar__font--size-icon--active" : ""}`}
                    onClick={() => dispatch(setFontSize(size))}
                    aria-label={`Text size ${size}px`}
                    aria-pressed={size === fontSize}
                  >
                    {/* Icons grow 20, 24, 28, 32px like the demo. */}
                    <RxLetterCaseCapitalize
                      style={{ width: 20 + i * 4, height: 20 + i * 4 }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="sidebar__bottom">
            <SidebarLink
              href="/settings"
              icon={<AiOutlineSetting />}
              onNavigate={onClose}
            >
              Settings
            </SidebarLink>
            <SidebarItem icon={<AiOutlineQuestionCircle />} disabled>
              Help &amp; Support
            </SidebarItem>
            <SidebarItem
              icon={uid ? <FiLogOut /> : <FiLogIn />}
              onClick={handleAuthClick}
            >
              {uid ? "Logout" : "Login"}
            </SidebarItem>
          </div>
        </div>
      </nav>
    </>
  );
}

function SidebarLink({
  href,
  icon,
  children,
  onNavigate,
}: {
  href: string;
  icon: ReactNode;
  children: ReactNode;
  onNavigate: () => void;
}) {
  const pathname = usePathname();
  const active = pathname === href;

  return (
    <Link className="sidebar__link--wrapper" href={href} onClick={onNavigate}>
      <div className={`sidebar__link--line${active ? " active--tab" : ""}`} />
      <div className="sidebar__icon--wrapper">{icon}</div>
      <div className="sidebar__link--text">{children}</div>
    </Link>
  );
}

// A sidebar row that isn't a link: either disabled (not-allowed cursor,
// as the PDF asks) or a button such as Login/Logout.
function SidebarItem({
  icon,
  children,
  disabled = false,
  onClick,
}: {
  icon: ReactNode;
  children: ReactNode;
  disabled?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      className={`sidebar__link--wrapper${disabled ? " sidebar__link--not-allowed" : ""}`}
      onClick={disabled ? undefined : onClick}
      aria-disabled={disabled || undefined}
    >
      <div className="sidebar__link--line" />
      <div className="sidebar__icon--wrapper">{icon}</div>
      <div className="sidebar__link--text">{children}</div>
    </button>
  );
}
