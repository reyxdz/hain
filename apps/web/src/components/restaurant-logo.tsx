/** On white, so any logo stays readable on any color. The restaurant's name is always next to it. */
export function RestaurantLogo({ src }: { src: string }) {
  return (
    // biome-ignore lint/performance/noImgElement: logos are resized once, when the owner uploads them.
    <img src={src} alt="" className="size-16 shrink-0 rounded-2xl bg-white object-contain p-1.5" />
  );
}
