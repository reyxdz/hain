"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

type Props = {
  label: string;
  isOpen: boolean;
  onClose: () => void;
  /** For forms: only the close button closes it, so a stray tap can't lose what was typed. */
  staysOpen?: boolean;
  children: ReactNode;
};

/** Remembers what a sheet is about, even while it slides away. A new `key` resets its contents. */
export function useSheet<T>() {
  const [state, setState] = useState<{ value: T | null; key: number; isOpen: boolean }>({
    value: null,
    key: 0,
    isOpen: false,
  });
  return {
    ...state,
    open: (value: T) => setState({ value, key: state.key + 1, isOpen: true }),
    close: () => setState((current) => ({ ...current, isOpen: false })),
  };
}

/** A panel that slides up from the bottom on phones, and opens in the middle of bigger screens. Closes with its button, the back gesture or a tap outside. */
export function Sheet({ label, isOpen, onClose, staysOpen = false, children }: Props) {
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
      onCancel={(event) =>
        staysOpen && event.target === event.currentTarget && event.preventDefault()
      }
      onClick={(event) => !staysOpen && event.target === event.currentTarget && onClose()}
    >
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="sticky top-4 z-10 float-right mr-4 -mb-12 grid size-12 place-items-center rounded-full bg-surface/90 shadow-sm"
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
