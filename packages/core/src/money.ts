const peso = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
  trailingZeroDisplay: "stripIfInteger",
});

export const formatPeso = (centavos: number) => peso.format(centavos / 100);
