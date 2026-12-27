"use client";

import { type ReactNode, useEffect, useRef } from "react";

type Props = { label: string; isOpen: boolean; onClose: () => void; children: ReactNode };

/** A panel that slides up from the bottom. Closes with its button, the back gesture or a tap outside. */
export function Sheet({ label, isOpen, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (isOpen) ref.current?.showModal();
    else ref.current?.close();
  }, [isOpen]);

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: Escape already closes a dialog.
    <dialog
      ref={ref}
      aria-label={label}
      className="sheet"
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="sticky top-4 z-10 float-right mr-4 -mb-11 grid size-11 place-items-center rounded-full bg-white/90 shadow-sm"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="size-4"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path strokeLinecap="round" d="m3 3 10 10M13 3 3 13" />
        </svg>
      </button>
      {children}
    </dialog>
  );
}
