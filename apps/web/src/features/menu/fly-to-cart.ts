/** Sends a copy of the photo into the cart button, to show where the item went. */
export function flyToCart(photo: HTMLElement | null, cartButton: HTMLElement | null) {
  if (!photo || !cartButton || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const from = photo.getBoundingClientRect();
  const to = cartButton.getBoundingClientRect();
  const size = Math.min(from.width, 160);

  const copy = photo.cloneNode() as HTMLElement;
  copy.className = "";
  copy.popover = "manual"; // Keeps it above the closing sheet.
  copy.style.cssText = `position:fixed;inset:auto;margin:0;padding:0;border:0;object-fit:cover;border-radius:50%;
    left:${from.left + (from.width - size) / 2}px;top:${from.top}px;width:${size}px;height:${size}px`;
  document.body.append(copy);
  copy.showPopover();

  const x = to.left + 34 - (from.left + from.width / 2);
  const y = to.top + to.height / 2 - (from.top + size / 2);
  copy.animate(
    [{ transform: "none" }, { transform: `translate(${x}px, ${y}px) scale(0.15)`, opacity: 0.6 }],
    { duration: 450, easing: "cubic-bezier(0.5, 0, 0.3, 1)" },
  ).onfinish = () => copy.remove();
}
