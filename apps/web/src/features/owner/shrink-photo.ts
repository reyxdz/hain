/** Makes a phone photo small enough to load quickly on a guest's mobile data. */
export async function shrinkPhoto(file: File) {
  const photo = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / Math.max(photo.width, photo.height));
  const [width, height] = [Math.round(photo.width * scale), Math.round(photo.height * scale)];
  return draw(width, height, "image/jpeg", (context) => {
    // Transparent pictures would turn black.
    context.fillStyle = "#fff";
    context.fillRect(0, 0, width, height);
    context.drawImage(photo, 0, 0, width, height);
  });
}

/** Fits a logo of any shape inside a square, keeping it see-through. */
export async function shrinkLogo(file: File) {
  const logo = await createImageBitmap(file);
  const size = 512;
  const scale = size / Math.max(logo.width, logo.height);
  const [width, height] = [logo.width * scale, logo.height * scale];
  return draw(size, size, "image/png", (context) =>
    context.drawImage(logo, (size - width) / 2, (size - height) / 2, width, height),
  );
}

function draw(
  width: number,
  height: number,
  type: string,
  paint: (context: CanvasRenderingContext2D) => void,
) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext("2d") as CanvasRenderingContext2D);
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject()), type, 0.82),
  );
}
