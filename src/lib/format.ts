const price = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  // Whole amounts show no cents: $690, but $690.50.
  trailingZeroDisplay: "stripIfInteger",
});

export const formatPrice = (cents: number) => price.format(cents / 100);
