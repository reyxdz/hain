import { encode } from "uqr";
import { tableName } from "@/components/table-name";
import { textColorOn } from "@/components/text-color-on";

type Restaurant = { slug: string; name: string; accent_color: string };
type Table = { label: string; code: string };

const WIDTH = 1200;
const HEIGHT = 1700;
const PANEL = 940;
const CODE = 760;

/** Draws the card that stands on a table, as a picture that can be shown, saved or printed. */
export async function drawTableCard(restaurant: Restaurant, table: Table) {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext("2d") as CanvasRenderingContext2D;
  const { fontFamily } = getComputedStyle(document.body);
  // The page already uses this font, so it only has to finish loading.
  await document.fonts.ready;

  /** Centered, and made smaller when it is too long to fit. */
  function write(text: string, y: number, size: number) {
    context.font = `600 ${size}px ${fontFamily}`;
    const fit = Math.min(1, (WIDTH - 160) / context.measureText(text).width);
    context.font = `600 ${Math.floor(size * fit)}px ${fontFamily}`;
    context.fillText(text, WIDTH / 2, y);
  }

  context.fillStyle = restaurant.accent_color;
  context.fillRect(0, 0, WIDTH, HEIGHT);
  context.fillStyle = textColorOn(restaurant.accent_color);
  context.textAlign = "center";
  write(restaurant.name, 150, 68);
  write("Scan to order", 310, 140);
  write(tableName(table.label), 1510, 140);
  write("Order and pay on your phone", 1615, 54);

  context.fillStyle = "#fff";
  context.beginPath();
  context.roundRect((WIDTH - PANEL) / 2, 400, PANEL, PANEL, 64);
  context.fill();

  const url = `${window.location.origin}/r/${restaurant.slug}/t/${table.code}`;
  const { data, size } = encode(url, { ecc: "M", border: 0 });
  // Whole pixels keep the squares sharp.
  const square = Math.floor(CODE / size);
  const left = Math.round((WIDTH - square * size) / 2);
  const top = Math.round(400 + (PANEL - square * size) / 2);
  context.fillStyle = "#000";
  data.forEach((row, y) => {
    row.forEach((isDark, x) => {
      if (isDark) context.fillRect(left + x * square, top + y * square, square, square);
    });
  });
  return canvas.toDataURL("image/png");
}
