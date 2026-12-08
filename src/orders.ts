const regions = ['関東', '関西', '中部', '九州'] as const;

export const orders = Array.from({ length: 96 }, (_, index) => ({
  id: `ORD-${1001 + index}`,
  day: (index % 12) + 1,
  region: regions[(index + Math.floor(index / 12)) % regions.length],
  total: 1200 + ((index * 1171) % 12500),
}));

export type Order = (typeof orders)[number];
export { regions };
