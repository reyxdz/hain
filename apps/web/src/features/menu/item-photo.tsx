import type { Ref } from "react";

type Props = { src: string; className: string; ref?: Ref<HTMLImageElement> };

/** Decorative: the item's name is always written next to it. */
export function ItemPhoto({ src, className, ref }: Props) {
  return (
    // biome-ignore lint/performance/noImgElement: photos are resized once, when the owner uploads them.
    <img
      ref={ref}
      src={src}
      alt=""
      loading="lazy"
      className={`shrink-0 bg-ground object-cover ${className}`}
    />
  );
}
