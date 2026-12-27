import { parsePeso } from "@hain/core";
import type { ChangeEvent, ComponentProps } from "react";

export const fieldClass =
  "min-h-14 w-full min-w-0 rounded-2xl bg-ground px-4 text-lg font-normal placeholder:text-soft";

type Props = ComponentProps<"input"> & { label: string; hint?: string };

export function Field({ label, hint, ...props }: Props) {
  return (
    <label className="block text-lg font-semibold">
      {label} {hint && <span className="font-normal text-soft">{hint}</span>}
      <input {...props} className={`mt-2 ${fieldClass}`} />
    </label>
  );
}

/** For a price input: the browser stops the form and explains when the text isn't a price. */
export function checkPrice({ target }: ChangeEvent<HTMLInputElement>) {
  const isPrice = target.value.trim() === "" || parsePeso(target.value) !== null;
  target.setCustomValidity(isPrice ? "" : "Type a price in pesos, like 150 or 150.50");
}
