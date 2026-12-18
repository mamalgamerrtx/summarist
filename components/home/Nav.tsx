import Image from "next/image";

export default function Nav() {
  return (
    <nav className="nav">
      <div className="nav__wrapper">
        <figure className="nav__img--mask">
          <Image
            className="nav__img"
            src="/assets/logo.png"
            alt="logo"
            width={495}
            height={114}
            priority
          />
        </figure>
        <ul className="nav__list--wrapper">
          {/* TODO (Phase 3): open the auth modal */}
          <li className="nav__list nav__list--login">Login</li>
          <li className="nav__list nav__list--mobile">About</li>
          <li className="nav__list nav__list--mobile">Contact</li>
          <li className="nav__list nav__list--mobile">Help</li>
        </ul>
      </div>
    </nav>
  );
}
