"use client";

import Link from "next/link";
import { useRef } from "react";
import { usePathname } from "next/navigation";
import { Cross2Icon, HamburgerMenuIcon } from "@radix-ui/react-icons";
import styles from "./Navbar.module.css";

const links = [
  ["navHome", "/"],
  ["navCv", "/cv"],
  ["navProjects", "/#works"],
  ["navCareers", "/#experience"],
  ["navCertifications", "/#certifications"],
  ["navBlog", "/blog"],
  ["navContact", "/#contact"],
];

export default function Navbar({ profile }) {
  const dialog = useRef(null);
  const pathname = usePathname();
  const close = () => dialog.current?.close();

  function navigate(href) {
    close();
    if (href === "/" && pathname === "/") window.scrollTo({ top: 0, behavior: "instant" });
  }

  return (
    <>
      <button type="button" className={styles.trigger}
        onClick={() => dialog.current.showModal()} aria-haspopup="dialog" aria-label="Open menu">
        <HamburgerMenuIcon width={25} height={25} aria-hidden />
      </button>
      <dialog className={styles.panel} aria-label="Portfolio navigation" ref={dialog}
        onClick={(event) => { if (event.target === dialog.current) close(); }} data-lenis-prevent="">
        <div className={styles.inner}>
          <button className={styles.close} type="button" aria-label="Close menu" onClick={close}>
            <Cross2Icon width={25} height={25} aria-hidden />
          </button>
          <nav aria-label="Main navigation">
            {links.map(([key, href]) => (
              <Link key={href} href={href} onNavigate={() => navigate(href)}
                aria-current={pathname === href || pathname.startsWith(href + "/") ? "page" : undefined}>
                {profile[key]}
              </Link>
            ))}
          </nav>
        </div>
      </dialog>
    </>
  );
}
