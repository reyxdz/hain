import type { ComponentProps } from "react";

const looks = {
  primary: "bg-accent text-on-accent",
  secondary: "bg-ground text-ink",
  surface: "bg-surface text-ink",
};

export const buttonClass = (look: keyof typeof looks = "primary") =>
  `flex min-h-14 w-full items-center justify-center gap-3 rounded-2xl px-5 text-lg font-semibold transition-[transform,opacity] duration-150 active:scale-[0.97] disabled:opacity-50 ${looks[look]}`;

type Props = ComponentProps<"button"> & { look?: keyof typeof looks };

export function Button({ look, ...props }: Props) {
  return <button type="button" {...props} className={buttonClass(look)} />;
}
