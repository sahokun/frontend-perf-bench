export const reportRegions = [
  { slug: 'kanto', name: '関東' },
  { slug: 'kansai', name: '関西' },
  { slug: 'chubu', name: '中部' },
  { slug: 'kyushu', name: '九州' },
] as const;

export const reportWeeks = Array.from({ length: 128 }, (_, index) => ({
  number: index + 1,
  start: new Date(Date.UTC(2024, 0, 1 + index * 7)).toISOString().slice(0, 10),
}));

export const yen = new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY' });

export function ordersForReport(weekNumber: number, regionSlug: string) {
  const regionIndex = reportRegions.findIndex((region) => region.slug === regionSlug);
  return Array.from({ length: 96 }, (_, index) => ({
    code: `ORD-${weekNumber}-${regionIndex + 1}-${index + 1}`,
    day: index % 7 + 1,
    items: (weekNumber + index + regionIndex) % 8 + 1,
    total: 1200 + ((weekNumber * 197 + index * 1171 + regionIndex * 539) % 22000),
  }));
}
