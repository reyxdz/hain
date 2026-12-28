import type { ChangeEvent, ReactNode } from "react";

type Props = { children: ReactNode; onChoose: (file: File) => void };

export function PictureButton({ children, onChoose }: Props) {
  function choose({ target }: ChangeEvent<HTMLInputElement>) {
    const file = target.files?.[0];
    // So choosing the same file again still counts.
    target.value = "";
    if (file) onChoose(file);
  }
  return (
    <label className="grid min-h-14 cursor-pointer place-items-center rounded-2xl bg-ground px-4 text-center text-lg font-semibold has-focus-visible:outline-3 has-focus-visible:outline-accent">
      {children}
      <input type="file" accept="image/*" onChange={choose} className="sr-only" />
    </label>
  );
}
