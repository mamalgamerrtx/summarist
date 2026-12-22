import Image from "next/image";
import Link from "next/link";
import LoginButton from "@/components/auth/LoginButton";

export default function Nav() {
  return (
    <nav className="nav">
      <div className="nav__wrapper">
        <figure className="nav__img--mask">
          <Link href="/" className="nav__logo--link">
            <Image
              className="nav__img"
              src="/assets/logo.png"
              alt="Summarist home"
              width={495}
              height={114}
              priority
            />
          </Link>
        </figure>
        <ul className="nav__list--wrapper">
          <LoginButton as="li" className="nav__list nav__list--login" />
          <li className="nav__list nav__list--mobile">About</li>
          <li className="nav__list nav__list--mobile">Contact</li>
          <li className="nav__list nav__list--mobile">Help</li>
        </ul>
      </div>
    </nav>
  );
}
