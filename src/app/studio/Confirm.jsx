"use client";

import { createContext, useContext, useEffect, useRef, useState, useTransition } from "react";
import { Cross2Icon, ExitIcon, QuestionMarkCircledIcon, TrashIcon } from "@radix-ui/react-icons";
import { logout } from "./actions";
import controls from "./controls.module.css";
import ui from "./studio.module.css";

const ConfirmContext = createContext(null);

export function useConfirm() {
  return useContext(ConfirmContext);
}

export function ConfirmationProvider({ children }) {
  const [prompt, setPrompt] = useState(null);
  const modal = useRef(null);
  const answer = useRef(null);

  function confirm(title, message, action, kind = "default") {
    return new Promise(resolve => {
      answer.current = resolve;
      setPrompt({ title, message, action, kind });
    });
  }

  useEffect(() => {
    if (!prompt) return;
    const dialog = modal.current;
    dialog.returnValue = "";
    dialog.showModal();
    dialog.querySelector("[value=cancel]").focus();
  }, [prompt]);

  const Icon = prompt?.kind === "delete" ? TrashIcon : prompt?.kind === "exit" ? ExitIcon : QuestionMarkCircledIcon;
  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <dialog ref={modal} className={ui.confirm} aria-labelledby="confirm-title" aria-describedby="confirm-detail"
        onClose={event => {
          answer.current?.(event.currentTarget.returnValue === "accept");
          answer.current = null;
          setPrompt(null);
        }}>
        {prompt && <form method="dialog" data-kind={prompt.kind}>
          <div className={ui.confirmIcon}><Icon aria-hidden /></div>
          <button className={ui.close} value="dismiss" aria-label="Close"><Cross2Icon /></button>
          <h2 id="confirm-title">{prompt.title}</h2>
          <p id="confirm-detail">{prompt.message}</p>
          <footer>
            <button className={controls.secondary} value="cancel">Cancel</button>
            <button className={controls.primary} value="accept">{prompt.action}</button>
          </footer>
        </form>}
      </dialog>
    </ConfirmContext.Provider>
  );
}

export function SignOut({ email, isOwner }) {
  const confirm = useConfirm();
  const [pending, start] = useTransition();
  return (
    <div className={ui.account}>
      <span aria-hidden="true">{email[0].toUpperCase()}</span>
      <div><strong>{isOwner ? "Owner" : "Editor"}</strong><small title={email}>{email}</small></div>
      <button type="button" title="Sign out" aria-label="Sign out" disabled={pending} onClick={async () => {
        if (await confirm("Sign out of Hadverse?", "This will end your session on this device. You’ll lose any unsaved changes.", "Sign out", "exit")) {
          start(async () => {
            await logout();
            window.location.replace("/studio");
          });
        }
      }}><ExitIcon aria-hidden /><span>Sign out</span></button>
    </div>
  );
}
