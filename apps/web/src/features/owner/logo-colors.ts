import { colorsIn } from "@hain/core";

/** Reads the colors out of a logo, on this device. */
export async function getLogoColors(url: string) {
  const logo = new Image();
  // Without this, the browser won't let us read a picture from another address.
  logo.crossOrigin = "anonymous";
  logo.src = url;
  await logo.decode();
  const size = 160;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d") as CanvasRenderingContext2D;
  // Mixing neighboring pixels would invent colors that aren't in the logo.
  context.imageSmoothingEnabled = false;
  context.drawImage(logo, 0, 0, size, size);
  return colorsIn(context.getImageData(0, 0, size, size).data);
}
