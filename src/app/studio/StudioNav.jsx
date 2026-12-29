"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDownIcon, HamburgerMenuIcon } from "@radix-ui/react-icons";
import ui from "./studio.module.css";

export default function StudioNav({ label, children }) {
  const [open, setOpen] = useState(false);
  const menu = useRef(null);
  useEffect(() => {
    const nav = menu.current;
    const selected = nav.querySelector('[aria-current="page"]');
    if (!selected || nav.scrollHeight <= nav.clientHeight) return;
    const bottom = selected.getBoundingClientRect().bottom - nav.getBoundingClientRect().bottom;
    if (bottom > 0) nav.scrollTop += bottom + 10;
  }, [label]);
  return (
    <>
      <button type="button" className={ui.toggle} aria-expanded={open} aria-controls="studio-navigation"
        onClick={() => setOpen(!open)}>
        <HamburgerMenuIcon aria-hidden />{label}<ChevronDownIcon aria-hidden />
      </button>
      <nav ref={menu} id="studio-navigation" aria-label="Hadverse navigation" data-open={open}
        onKeyDown={e => { if (e.key === "Escape" && open) { setOpen(false); menu.current.previousElementSibling.focus(); } }}
        onClick={(event) => { if (event.target.closest("a")) setOpen(false); }}>
        {children}
      </nav>
    </>
  );
}
