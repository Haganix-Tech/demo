const DAY_MS = 86_400_000;
const INDIA_OFFSET_MS = 330 * 60_000;
const START_DAY = Math.floor(
  Date.parse("2026-12-05T00:00:00+05:30") / DAY_MS + INDIA_OFFSET_MS / DAY_MS,
);

export function getDailyAdvertisementIndex(date: Date, count: number): number {
  if (count <= 0) return 0;
  const day = Math.floor((date.getTime() + INDIA_OFFSET_MS) / DAY_MS);
  return (((day - START_DAY) % count) + count) % count;
}
