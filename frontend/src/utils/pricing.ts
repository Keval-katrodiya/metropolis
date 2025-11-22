const PRICE_TIERS: Record<number, number> = {
  1: 150,
  2: 100,
  3: 75,
  4: 50,
};

export const getPriceForTier = (tier: number): number => {
  return PRICE_TIERS[tier] || 50;
};

export const formatPrice = (price: number): string => {
  return `$${price.toFixed(2)}`;
};

