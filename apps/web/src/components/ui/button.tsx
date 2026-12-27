import type { ComponentProps } from "react";

const looks = {
  primary: "bg-accent text-on-accent",
  secondary: "bg-ground text-ink",
  surface: "bg-surface text-ink",
};

export const buttonClass = (look: keyof typeof looks = "primary") =>
  `flex min-h-14 w-full min-w-0 flex-wrap items-center justify-center gap-x-3 rounded-2xl px-4 py-2 text-lg leading-tight font-semibold transition-[transform,opacity] duration-150 hover:opacity-90 active:scale-[0.97] disabled:opacity-50 ${looks[look]}`;

type Props = ComponentProps<"button"> & { look?: keyof typeof looks };

export function Button({ look, ...props }: Props) {
  return <button type="button" {...props} className={buttonClass(look)} />;
}
