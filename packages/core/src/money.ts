const peso = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
  trailingZeroDisplay: "stripIfInteger",
});

export const formatPeso = (centavos: number) => peso.format(centavos / 100);

/** Reads a price someone typed, like "1,250.50". Returns null when it isn't one. */
export function parsePeso(text: string) {
  const [, pesos, centavos = ""] =
    /^(\d{1,6})(?:\.(\d{1,2}))?$/.exec(text.replace(/[₱,\s]/g, "")) ?? [];
  return pesos ? Number(pesos) * 100 + Number(centavos.padEnd(2, "0")) : null;
}
